import userRoutes from '../routes/user.js';
import express from 'express';
import productRoutes from '../routes/product.js';
import orderRoutes from '../routes/order.js';

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: userRoutes,
  },
  {
    path: '/product',
    route: productRoutes,
  },
  {
    path: '/order',
    route: orderRoutes,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;
