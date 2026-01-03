import product from "../models/product.js";

export const getProductByIdData = async (id) => {
  try {
    return await product.findById(id);
  } catch (error) {
    return false;
  }
};

export const updateProductByIdData = async (id, data) => {
  try {
    return await product.findByIdAndUpdate(id, data);
  } catch (error) {
    return false;
  }
};