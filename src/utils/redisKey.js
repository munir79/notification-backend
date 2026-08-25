export const productCacheKey = (id) => {
  return `products:item:${id}`;
};

export const productListCacheKey = (query) => {
  const params = new URLSearchParams();
  Object.keys(query)
    .sort()
    .forEach((key) => {
      const value = query[key];

      if (value !== undefined && value !== "") {
        params.set(key, value);
      }
    });

  return `products:list:${params.toString()}`;
};