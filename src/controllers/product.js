import { checkUserByEmailData } from '../services/user.js';
import product from '../models/product.js';
import { getProductByIdData, updateProductByIdData,  } from '../services/product.js';

export const getAllProducts = async (req, res) => {
  try {
    const useremail = req.email;
    const checkuser = await checkUserByEmailData(useremail);
    if (!checkuser) {
      return res.status(402).json({
        res: 'error',
        msg: `User is not exists with ${useremail}`,
      });
    }
    const products = await product.find({});
    if (products) {
      res.status(200).json({
        res: 'success',
        msg: 'All products Data are Fetched Now.',
        data: products,
      });
    } else {
      res
        .status(200)
        .json({ res: 'error', msg: 'Error accourd in fetching products' });
    }
  } catch (error) {
    res.status(500).json({ res: 'error', msg: 'Error accourd' });
  }
};

export const addProducts = async (req, res) => {
  try {
    const { name, category, brand, price, description, stock } = req.body;
    
    const useremail = req.email;
    const checkuser = await checkUserByEmailData(useremail);
    if (!checkuser) {
      return res.status(402).json({
        res: 'error',
        msg: `User is not exists with ${useremail}`,
      });
    }
    const prod = await product.findOne({ name });
    if (prod) {
      return res.status(400).json({ message: "Product already exists" });
    }
    const imageUrls = req.files?.map((file) => file.path) || [];

    const products = await product.create({
      name: name,
      category: category,
      brand: brand,
      price: price,
      description: description,
      images: imageUrls,
      stock: stock,
    });
    if (category) {
      res.status(200).json({
        res: 'success',
        msg: 'Product is created successfully.',
        data: products,
      });
    } else {
      res
        .status(500)
        .json({ res: 'error', msg: 'Error accourd in adding product' });
    }
  } catch (error) {
    res.status(500).json({ res: 'error', msg: 'Error accourd' });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { name, category, brand, price, description, stock } = req.body;
    const productid = req.params.id;
    const useremail = req.email;
    const checkuser = await checkUserByEmailData(useremail);
    if (!checkuser) {
      return res.status(402).json({
        res: 'error',
        msg: `User is not exists with ${useremail}`,
      });
    }
    const productt = await getProductByIdData(productid);
    if (!productt) {
      return res.status(403).json({
        res: 'error',
        msg: `product is not exists`,
      });
    }
    const imageUrls = req.files?.map((file) => file.path) || [];
    const updateproduct = await updateProductByIdData(productid, {
      name: name,
      category: category,
      brand: brand,
      price: price,
      images: imageUrls,
      description: description,
      stock: stock,
    });
    if (updateproduct) {
      res.status(200).json({
        res: 'success',
        msg: 'Product details is updated now.',
      });
    } else {
      res
        .status(500)
        .json({ res: 'error', msg: 'Error in updateing product details' });
    }
  } catch (error) {
    res.status(500).json({ res: 'error', msg: 'Error accourd' });
  }
};
//     const useremail = req.email;
//     const carid = req.params.id;
//     const checkuser = await checkUserByEmailData(useremail);
//     if (!checkuser) {
//       return res.status(402).json({
//         res: 'error',
//         msg: `User is not exists with ${useremail}`,
//       });
//     }
//     console.log(carid, '------------------------>');
//     const car = await getCarByIdData(carid);
//     if (car) {
//       res.status(200).json({
//         res: 'success',
//         msg: 'Car Data are Fetched Now.',
//         data: car,
//       });
//     } else {
//       res
//         .status(200)
//         .json({ res: 'error', msg: 'Error accourd in fetching car' });
//     }
//   } catch (error) {
//     console.log('error-------------------------->', error);
//     res.status(500).json({ res: 'error', msg: 'Error accourd' });
//   }
// };

// export const deleteCar = async (req, res) => {
//   try {
//     const useremail = req.email;
//     const carid = req.params.id;
//     const checkuser = await checkUserByEmailData(useremail);
//     if (!checkuser) {
//       return res.status(402).json({
//         res: 'error',
//         msg: `User is not exists with ${useremail}`,
//       });
//     }

//     const carrr = await deleteCarData(carid);
//     if (carrr) {
//       res.status(200).json({
//         res: 'success',
//         msg: 'Car Data is deleted',
//       });
//     } else {
//       res
//         .status(500)
//         .json({ res: 'error', msg: 'Error accourd in deleteing car' });
//     }
//   } catch (error) {
//     console.log('error-------------------------->', error);
//     res.status(500).json({ res: 'error', msg: 'Error accourd' });
//   }
// };
