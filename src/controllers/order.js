import { stripe } from '../config/stripe.js';
import order from '../models/order.js';
import { checkUserByEmailData } from '../services/user.js';
import { sendMail } from '../utils/sendEmail.js';

export const createOrder = async (req, res) => {
  try {
    const { amount, items, shippingAddress } = req.body;

    const useremail = req.email;
    const checkuser = await checkUserByEmailData(useremail);

    if (!checkuser) {
      return res.status(402).json({
        res: 'error',
        msg: `User does not exist with ${useremail}`,
      });
    }

    // Create order in DB
    const newOrder = await order.create({
      userId: checkuser._id,
      items,
      totalAmount: amount,
      paymentStatus: 'Pending',
      shippingAddress: shippingAddress || '',
    });

    // Stripe Checkout Session
    const line_items = items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.name },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));
    // we get URL that set according to the configuration that we apply. we move on this url and pay the amount.
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      customer_email: checkuser.email,
      metadata: {
        orderId: newOrder._id.toString(),
        userId: checkuser._id.toString(),
      },
      success_url:`${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/cancel`,
    });

    res.status(200).json({
      success: true,
      message: 'Order created and checkout started',
      orderId: newOrder._id,
      checkoutUrl: session.url,
      sessionId: session.id,
    });
  } catch (error) {
    res.status(500).json({ message: 'Order creation error', error: error.message });
  }
};


export const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  console.log("sign", sig);
  
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
    console.log('webhook run 1', event);
    
  } catch (err) {
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  // Handle successful payment
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
        console.log('webhook run 2', orderId);

    if (!orderId) {
      return res.status(400).json({ error: 'Missing orderId' });
    }

    try {
      const Order = await order.findById(orderId).populate('userId');
      if (Order) {
        Order.paymentStatus = 'Paid';
        await Order.save();

        // Send email confirmation
        if (Order.userId && Order.userId.email) {
          try {
            const amount = Order.totalAmount;
            const emailContent = `
              <h3>Payment Received </h3>
              <p>Thank you for your purchase!</p>
              <p><b>Order ID:</b> ${Order._id}</p>
              <p><b>Amount Paid:</b> $${(amount / 100).toFixed(2)}</p>
              <p><b>Payment Status:</b> Paid</p>
              <p>Your order will be processed shortly.</p>
            `;
            
            await sendMail(
              'Payment Confirmation - Order Received',
              emailContent,
              Order.userId.email,
              'HTML'
            );

            await sendMail(
              'New Order Payment Received',
              `Order: ${Order._id} | Customer: ${Order.userId.email} | Amount: $${(amount / 100).toFixed(2)}`,
              process.env.ADMINEMAIL,
              'HTML'
            );
            
          } catch (emailError) {
              console.error(`Email failed for order ${Order._id}:`, emailError.message);
          }
        }
      } 
    } catch (error) {
        console.error("Order DB update failed:", error.message);
    }
  }

  // Handle payment failure
  if (event.type === 'charge.failed') {
    const charge = event.data.object;
    const orderId = charge.metadata?.orderId;

    if (orderId) {
      try {
        const Order = await order.findById(orderId).populate('userId');
        if (Order) {
          Order.paymentStatus = 'Failed';
          await Order.save();
        } 
      } catch (error) {
            console.error(`Email sending failed for order ${Order._id}:`, emailError.message);
      }
    }
  }

  // Always respond 200 OK to Stripe
  res.json({ received: true });
};


export const updateOrder = async (req, res) => {
  try {
    const { status } = req.body;
    const { orderId } = req.params;
    
    
    const validStatuses = ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }
    
    const Order = await order.findById(orderId).populate('userId');
    if (!Order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if(Order.status == status){
      return res.status(400).json({ message: `Order is already in ${status} status` });
    }
    Order.status = status;
    await Order.save();

    const emailContent = `
      <h3>Order Update</h3>
      <p>Your order with ID <b>${Order._id}</b> has been updated to <b>${status}</b>.</p>
      <p>Thank you for shopping with us!</p>
    `;


    if (Order.userId && Order.userId.email) {
      await sendMail(
        'Order Status Updated',
        emailContent,
        Order.userId.email,
        'HTML'
      );
      await sendMail(
        'Order Status Updated (Admin)',
        `Order with ID <b>${Order._id}</b> updated to <b>${status}</b>.`,
        process.env.ADMINEMAIL,
        'HTML'
      );
    }

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};
