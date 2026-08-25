import { notifyAdmins, sendToUser } from "../../socket/socket.manager.js";
import { NotificationService } from "../notification/notification.service.js";
import { Product } from "./product.model.js";


// 1. Create Product
const createProduct = async (payload) => {
  const { name, description, price, category, stock, createdBy, images } = payload;

  // Create product
  const product = await Product.create({
    name,
    description,
    price,
    category,
    stock,
    createdBy,
    images: images || [],
  });

  // Populate createdBy
  const populatedProduct = await Product.findById(product._id)
    .populate("createdBy", "name email role");

  // ============================================
  // 1. PRODUCT ADDED NOTIFICATION FOR USER
  // ============================================
  const userNotification = await NotificationService.createNotification({
    userId: createdBy,
    type: "product_added",
    title: "Product Added Successfully! ✅",
    message: `Your product "${name}" has been added successfully.`,
    data: {
      productId: product._id,
      name: product.name,
      price: product.price,
      category: product.category,
      addedAt: new Date().toISOString(),
    },
  });

  // Send real-time to the user who added the product
  sendToUser(createdBy.toString(), "new_notification", {
    id: userNotification._id,
    type: userNotification.type,
    title: userNotification.title,
    message: userNotification.message,
    data: userNotification.data,
    createdAt: userNotification.createdAt,
  });

  // ============================================
  // 2. ADMIN NOTIFICATION FOR NEW PRODUCT
  // ============================================
  const adminNotification = await NotificationService.createNotification({
    userId: createdBy,
    type: "product_added",
    title: "New Product Added! 🛍️",
    message: `A new product "${name}" has been added by ${populatedProduct.createdBy.name}`,
    data: {
      productId: product._id,
      name: product.name,
      price: product.price,
      category: product.category,
      addedBy: {
        id: populatedProduct.createdBy._id,
        name: populatedProduct.createdBy.name,
        email: populatedProduct.createdBy.email,
      },
      addedAt: new Date().toISOString(),
    },
  });

  // Send real-time to all admins
  notifyAdmins({
    type: "admin_new_product",
    title: "New Product Added! 🛍️",
    message: `New product "${name}" added by ${populatedProduct.createdBy.name}`,
    data: {
      productId: product._id,
      name: product.name,
      price: product.price,
      category: product.category,
      addedBy: {
        id: populatedProduct.createdBy._id,
        name: populatedProduct.createdBy.name,
        email: populatedProduct.createdBy.email,
      },
      addedAt: new Date().toISOString(),
    },
    createdAt: new Date().toISOString(),
  });

  console.log(`✅ Product created: ${name}`);
  console.log(`📨 Product notification sent to user`);
  console.log(`📨 Admin notification sent for new product`);

  return populatedProduct;
};

// 2. Get All Products
const getAllProducts = async (page = 1, limit = 20, filter = {}) => {
  const skip = (page - 1) * limit;

  const query = { isActive: true, ...filter };

  const [products, totalCount] = await Promise.all([
    Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "name email"),
    Product.countDocuments(query),
  ]);

  return {
    products,
    totalCount,
    currentPage: page,
    totalPages: Math.ceil(totalCount / limit),
    hasMore: page * limit < totalCount,
  };
};

// 3. Get Single Product
const getProductById = async (productId) => {
  const product = await Product.findById(productId)
    .populate("createdBy", "name email");

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

// 4. Update Product
const updateProduct = async (productId, payload, userId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  // Check if user owns the product or is admin
  if (product.createdBy.toString() !== userId.toString()) {
    throw new Error("You are not authorized to update this product");
  }

  const updatedProduct = await Product.findByIdAndUpdate(
    productId,
    payload,
    { new: true, runValidators: true }
  ).populate("createdBy", "name email");

  return updatedProduct;
};

// 5. Delete Product
const deleteProduct = async (productId, userId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  // Check if user owns the product or is admin
  if (product.createdBy.toString() !== userId.toString()) {
    throw new Error("You are not authorized to delete this product");
  }

  // Soft delete (set isActive to false)
  product.isActive = false;
  await product.save();

  return product;
};

// 6. Get Products by User
const getProductsByUser = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const [products, totalCount] = await Promise.all([
    Product.find({ createdBy: userId, isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments({ createdBy: userId, isActive: true }),
  ]);

  return {
    products,
    totalCount,
    currentPage: page,
    totalPages: Math.ceil(totalCount / limit),
    hasMore: page * limit < totalCount,
  };
};

export const ProductService = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductsByUser,
};