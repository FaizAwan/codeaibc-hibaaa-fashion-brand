/* schema.js — admin module definitions. Each field: name, label, type, required, options, flt (filter), computed. */
const MODULES = {};

MODULES.products = {
  title: "Products", refLabel: "name",
  fields: [
    { name: "name", label: "Product name", type: "text", required: true },
    { name: "cat", label: "Category", type: "ref", module: "categories", required: true, flt: true },
    { name: "concerns", label: "Skin concerns (comma separated)", type: "text" },
    { name: "price", label: "Price (PKR)", type: "number", min: 1, required: true },
    { name: "oldPrice", label: "Old price (PKR, optional)", type: "number", min: 0 },
    { name: "sizes", label: "Sizes (comma separated)", type: "text" },
    { name: "stock", label: "Stock (units)", type: "number", min: 0, required: true },
    { name: "sold", label: "Units sold (popularity)", type: "number", min: 0 },
    { name: "rating", label: "Rating (0-5)", type: "number", min: 0 },
    { name: "short", label: "Short description", type: "textarea", required: true },
    { name: "benefits", label: "Benefits (one per line)", type: "textarea" },
    { name: "howTo", label: "How to use", type: "textarea" },
    { name: "ingredients", label: "Ingredients", type: "textarea" },
    { name: "hue", label: "Art hue (140-330)", type: "number", min: 0 }
  ]
};
MODULES.categories = {
  title: "Categories", refLabel: "name",
  fields: [
    { name: "name", label: "Category name", type: "text", required: true },
    { name: "desc", label: "Description", type: "text" }
  ]
};
MODULES.orders = {
  title: "Orders", refLabel: "orderNo", financial: true,
  fields: [
    { name: "orderNo", label: "Order number", type: "text", required: true },
    { name: "name", label: "Customer name", type: "text", required: true, flt: true },
    { name: "phone", label: "Phone", type: "text", required: true },
    { name: "address", label: "Address", type: "text" },
    { name: "city", label: "City", type: "text" },
    { name: "payment", label: "Payment", type: "select", options: ["Cash on Delivery", "JazzCash", "EasyPaisa", "Card (demo)"], flt: true },
    { name: "items", label: "Items", type: "textarea", computed: true },
    { name: "subtotal", label: "Subtotal (PKR)", type: "number", computed: true },
    { name: "discount", label: "Discount (PKR)", type: "number", computed: true },
    { name: "shipping", label: "Shipping (PKR)", type: "number", computed: true },
    { name: "total", label: "Total (PKR)", type: "number", computed: true },
    { name: "status", label: "Status", type: "select", options: ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"], flt: true },
    { name: "reason", label: "Cancel reason", type: "text", computed: true }
  ]
};
MODULES.customers = {
  title: "Customers", refLabel: "name",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "phone", label: "Phone", type: "text" },
    { name: "city", label: "City", type: "text" }
  ]
};
MODULES.coupons = {
  title: "Coupons", refLabel: "code",
  fields: [
    { name: "code", label: "Coupon code", type: "text", required: true },
    { name: "percent", label: "Discount %", type: "number", min: 1, required: true },
    { name: "active", label: "Active", type: "checkbox" }
  ]
};
MODULES.reviews = {
  title: "Reviews", refLabel: "name",
  fields: [
    { name: "name", label: "Reviewer name", type: "text", required: true },
    { name: "product", label: "Product", type: "ref", module: "products", required: true, flt: true },
    { name: "rating", label: "Rating (1-5)", type: "number", min: 1, required: true },
    { name: "text", label: "Review", type: "textarea", required: true },
    { name: "status", label: "Status", type: "select", options: ["Approved", "Hidden"], flt: true }
  ]
};
MODULES.posts = {
  title: "Blog posts", refLabel: "title",
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "excerpt", label: "Excerpt", type: "textarea", required: true },
    { name: "body", label: "Body", type: "textarea", required: true },
    { name: "date", label: "Date", type: "date", required: true }
  ]
};
MODULES.banners = {
  title: "Banners", refLabel: "text",
  fields: [
    { name: "text", label: "Banner text", type: "text", required: true },
    { name: "active", label: "Active", type: "checkbox" }
  ]
};
MODULES.messages = {
  title: "Contact messages", refLabel: "name",
  fields: [
    { name: "name", label: "From", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "subject", label: "Subject", type: "text" },
    { name: "message", label: "Message", type: "textarea", required: true },
    { name: "date", label: "Date", type: "date" },
    { name: "status", label: "Status", type: "select", options: ["New", "Replied"], flt: true }
  ]
};
MODULES.subscribers = {
  title: "Newsletter subscribers", refLabel: "email",
  fields: [
    { name: "email", label: "Email", type: "email", required: true },
    { name: "date", label: "Date", type: "date" }
  ]
};
MODULES.settings = {
  title: "Settings", refLabel: "key",
  fields: [
    { name: "key", label: "Setting", type: "text", required: true },
    { name: "value", label: "Value", type: "text", required: true }
  ]
};
MODULES.auditlog = {
  title: "Audit log", refLabel: "id", readOnly: true,
  fields: [
    { name: "ts", label: "When", type: "text" },
    { name: "user", label: "User", type: "text", flt: true },
    { name: "action", label: "Action", type: "text", flt: true },
    { name: "module", label: "Module", type: "text", flt: true },
    { name: "detail", label: "Detail", type: "text" }
  ]
};