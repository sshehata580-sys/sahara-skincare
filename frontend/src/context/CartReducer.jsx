// Takes the cart now (items) and what happened (action), and returns the new cart
function cartReducer(items, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const { _id, name, price, image, stock } = action.product;
      const category = action.product.category?.name; // shown in the cart
      const existing = items.find((item) => item._id === _id);

      if (existing) {
        // Already in the cart: one more, but never more than the stock
        return items.map((item) =>
          item._id === _id
            ? { _id, name, price, image, stock, category, qty: Math.min(item.qty + 1, stock) }
            : item
        );
      }
      return [...items, { _id, name, price, image, stock, category, qty: 1 }];
    }

    case "REMOVE_ITEM":
      return items.filter((item) => item._id !== action.id);

    case "UPDATE_QTY":
      return items.map((item) =>
        item._id === action.id
          ? { ...item, qty: Math.min(Math.max(action.qty, 1), item.stock) }
          : item
      );

    case "CLEAR":
      return [];

    default:
      return items;
  }
}

export default cartReducer;