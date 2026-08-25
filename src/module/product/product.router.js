import express from "express";
import { ProductController } from "./product.controller.js";

const router = express.Router();

// Create product
router.post("/", ProductController.createProduct);

// Get all products
router.get("/", ProductController.getAllProducts);

// Get products by user
router.get("/user/:userId", ProductController.getProductsByUser);

// Get single product
router.get("/:id", ProductController.getProductById);

// Update product
router.patch("/:id", ProductController.updateProduct);

// Delete product
router.delete("/:id", ProductController.deleteProduct);

export const ProductRouter = router;