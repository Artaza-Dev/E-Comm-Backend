import Joi from 'joi';

const validation = Joi.object({
  name: Joi.string().required(),
  category: Joi.string().required(),
  brand: Joi.string().optional(),
  price: Joi.number().required(),
  description: Joi.string().optional(),
  images: Joi.array().items(Joi.string()).optional(),
  stock: Joi.number().optional(),
});

const productValidation = async (req, res, next) => {
    
  const payload = {
    name: req.body.name,
    category: req.body.category,
    brand: req.body.brand,
    price: req.body.price ? Number(req.body.price) : null,
    description: req.body.description,
    images: req.body.images,
    stock: req.body.stock ? Number(req.body.stock) : null,
  };
  
  const { error } = validation.validate(payload);
  if (error) {
    res.status(406);
    return res
      .status(406)
      .json({ status: false, message: 'Error in product Data', error });
  } else {
    next();
  }
};
export default productValidation;
