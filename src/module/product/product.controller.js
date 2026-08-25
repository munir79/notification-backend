import { ProductService } from "./product.service.js";

// 1. Create Product
const createProduct = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      createdBy: req.user?.id || req.body.createdBy,
    };

    const product = await ProductService.createProduct(payload);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

// 2. Get All Products
const getAllProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category } = req.query;
    const filter = category ? { category } : {};

    const result = await ProductService.getAllProducts(
      parseInt(page),
      parseInt(limit),
      filter
    );

    res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// 3. Get Single Product
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await ProductService.getProductById(id);

    res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

// 4. Update Product
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || req.body.userId;

    const product = await ProductService.updateProduct(id, req.body, userId);

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

// 5. Delete Product
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || req.body.userId;

    const product = await ProductService.deleteProduct(id, userId);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

// 6. Get Products by User
const getProductsByUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const result = await ProductService.getProductsByUser(
      userId,
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      message: "User products fetched successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const ProductController = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductsByUser,
};