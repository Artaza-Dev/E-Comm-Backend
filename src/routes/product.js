import express from 'express';
// import categoryValidation from '../validation/category.js';
import auth from '../middleware/auth.js';
import { addProducts, getAllProducts, updateProduct } from '../controllers/product.js';
import productValidation from '../validation/product.js';
import uploads from '../config/multer-config.js'
import {checkRole} from '../middleware/roleBaseAccess.js'

const router = express.Router();

router.get('/getallproducts', auth, getAllProducts);
router.post('/addproduct', auth, checkRole(['admin']), uploads.array("images", 2) , productValidation, addProducts);
router.put('/updateproduct/:id', auth, checkRole(['admin']), uploads.array("images", 2) , productValidation, updateProduct);

export default router;
