 import React, { useEffect, useState, useRef, useMemo, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ProductCards from "./ProductCards";
import { useDispatch } from "react-redux";
import { addToCart } from "./RTK/Slices/cartSlice";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [topRatedProducts, setTopRatedProducts] = useState([]);
  const [currentProductPage, setCurrentProductPage] = useState(0);
  const [currentCategoryPage, setCurrentCategoryPage] = useState(0);
  const [categoryProductIndices, setCategoryProductIndices] = useState({});
  const [imageError, setImageError] = useState({});
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const PRODUCTS_PER_PAGE = 5;
  const CATEGORIES_PER_PAGE = 5;

  // حساب عدد صفحات الفئات
  const categoryPagesCount = Math.ceil(categories.length / CATEGORIES_PER_PAGE);
  const productPagesCount = Math.ceil(topRatedProducts.length / PRODUCTS_PER_PAGE);

  // Cache for category products
  const categoryProductsCache = useRef({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const productsResponse = await axios.get(
          "https://dummyjson.com/products?limit=200"
        );
        const allProducts = productsResponse.data.products;
        setProducts(allProducts);

        const sortedByRating = [...allProducts]
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 20);
        setTopRatedProducts(sortedByRating);

        const categoriesResponse = await axios.get(
          "https://dummyjson.com/products/categories"
        );
        setCategories(categoriesResponse.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  // Slider auto move
  useEffect(() => {
    if (products.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) =>
          prev === products.length - 1 ? 0 : prev + 1
        );
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [products]);

  // Close search suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update suggestions on search query change
  useEffect(() => {
    if (searchQuery.length > 1) {
      // Search in categories
      const filteredCategories = categories
        .filter(
          (category) =>
            category.name &&
            category.name
              .toLowerCase()
              .includes(searchQuery.toLowerCase())
        )
        .map((category) => ({ ...category, type: "category" }));

      // Search in products
      const filteredProducts = products
        .filter((product) => {
          const title = product.title || "";
          const description = product.description || "";
          const brand = product.brand || "";
          const query = searchQuery.toLowerCase();

          return (
            title.toLowerCase().includes(query) ||
            description.toLowerCase().includes(query) ||
            brand.toLowerCase().includes(query)
          );
        })
        .map((product) => ({ ...product, type: "product" }));

      const allSuggestions = [
        ...filteredCategories,
        ...filteredProducts,
      ];
      setSuggestions(allSuggestions.slice(0, 10));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery, categories, products]);

  // Memoize category products to prevent unnecessary recalculations
  const getCategoryProducts = useCallback((categorySlug) => {
    if (categoryProductsCache.current[categorySlug]) {
      return categoryProductsCache.current[categorySlug];
    }

    const filteredProducts = products.filter(
      (p) => p.category === categorySlug
    );
    categoryProductsCache.current[categorySlug] = filteredProducts;
    return filteredProducts;
  }, [products]);

  // Memoize current products for each category
  const getCurrentCategoryProducts = useCallback((categorySlug, pageIndex) => {
    const categoryProducts = getCategoryProducts(categorySlug);
    const startIndex = pageIndex * PRODUCTS_PER_PAGE;
    return categoryProducts.slice(
      startIndex,
      startIndex + PRODUCTS_PER_PAGE
    );
  }, [getCategoryProducts]);

  // Get categories for current page
  const getCurrentCategories = () => {
    const startIndex = currentCategoryPage * CATEGORIES_PER_PAGE;
    return categories.slice(
      startIndex,
      startIndex + CATEGORIES_PER_PAGE
    );
  };

  // Get category page numbers
  const getCategoryPageNumbers = () => {
    const totalPages = Math.ceil(
      categories.length / CATEGORIES_PER_PAGE
    );
    const pages = [];
    for (let i = totalPages; i >= 1; i--) {
      pages.push(i);
    }
    return pages;
  };

  // Get top rated products for current page
  const getCurrentProducts = () => {
    const startIndex = currentProductPage * PRODUCTS_PER_PAGE;
    return topRatedProducts.slice(
      startIndex,
      startIndex + PRODUCTS_PER_PAGE
    );
  };

  // Handle add to cart
  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    dispatch(addToCart(product));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim() && suggestions.length > 0) {
      const firstSuggestion = suggestions[0];
      if (firstSuggestion.type === "category") {
        navigate(`/shop/${firstSuggestion.slug}`);
      } else {
        navigate(`/product/${firstSuggestion.id}`);
      }
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === "category") {
      navigate(`/shop/${suggestion.slug}`);
    } else {
      navigate(`/product/${suggestion.id}`);
    }
    setShowSuggestions(false);
    setSearchQuery(
      suggestion.type === "category"
        ? suggestion.name
        : suggestion.title
    );
  };

  const handleCategoryProductPageChange = (
    categorySlug,
    newIndex
  ) => {
    setCategoryProductIndices((prev) => ({
      ...prev,
      [categorySlug]: newIndex,
    }));
  };

  const navigateToProductDetails = (productId) => {
    navigate(`/product/${productId}`);
  };

  const handleImageError = (imageId) => {
    setImageError((prev) => ({ ...prev, [imageId]: true }));
  };

  const getImageUrl = (product) => {
    if (imageError[product.id]) {
      return "https://via.placeholder.com/200x150?text=Image+Not+Found";
    }
    return product.images && product.images[0]
      ? product.images[0]
      : "https://via.placeholder.com/200x150";
  };

  // Optimized CategorySection component
  const CategorySection = React.memo(({ category }) => {
    const currentProductIndex = categoryProductIndices[category.slug] || 0;
    const currentProducts = getCurrentCategoryProducts(category.slug, currentProductIndex);
    const categoryProducts = getCategoryProducts(category.slug);
    const productsPerPage = PRODUCTS_PER_PAGE;
    const productPagesCount = Math.ceil(categoryProducts.length / productsPerPage);

    return (
      <div
        key={category.slug}
        style={{
          marginBottom: "40px",
          position: "relative",
          
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "15px",
          }}
        >
          <h3
            style={{
              borderBottom: "2px solid #007bff",
              paddingBottom: "10px",
              margin: 0,
            }}
          >
            {category.name} ({categoryProducts.length} منتج)
          </h3>
          {categoryProducts.length > productsPerPage && (
            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: "14px", color: "#666" }}>
                الصفحة {currentProductIndex + 1} من {productPagesCount}
              </span>
              <button
                onClick={() =>
                  handleCategoryProductPageChange(
                    category.slug,
                    Math.max(currentProductIndex - 1, 0)
                  )
                }
                disabled={currentProductIndex === 0}
                style={{
                  padding: "8px 12px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  backgroundColor:
                    currentProductIndex === 0
                      ? "#f5f5f5"
                      : "white",
                  color:
                    currentProductIndex === 0
                      ? "#999"
                      : "#333",
                  cursor:
                    currentProductIndex === 0
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                ‹
              </button>
              <button
                onClick={() =>
                  handleCategoryProductPageChange(
                    category.slug,
                    Math.min(
                      currentProductIndex + 1,
                      productPagesCount - 1
                    )
                  )
                }
                disabled={
                  currentProductIndex === productPagesCount - 1
                }
                style={{
                  padding: "8px 12px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  backgroundColor:
                    currentProductIndex === productPagesCount - 1
                      ? "#f5f5f5"
                      : "white",
                  color:
                    currentProductIndex === productPagesCount - 1
                      ? "#999"
                      : "#333",
                  cursor:
                    currentProductIndex === productPagesCount - 1
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                ›
              </button>
            </div>
          )}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
          }}
        >
          {currentProducts.map((p) => (
            <div
              key={p.id}
              style={{
                border: "1px solid #eee",
                borderRadius: "8px",
                padding: "15px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  position: "relative",
                  height: "150px",
                  marginBottom: "10px",
                }}
                onClick={() => navigateToProductDetails(p.id)}
              >
                <img
                  src={getImageUrl(p)}
                  alt={p.title}
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    borderRadius: "6px",
                  }}
                  onError={() => handleImageError(p.id)}
                />
              </div>
              <h4 style={{ margin: "10px 0", fontSize: "16px" }}>
                {p.title}
              </h4>
              <p
                style={{
                  fontWeight: "bold",
                  color: "#007bff",
                  margin: "10px 0",
                }}
              >
                ${p.price}
              </p>
              <button
                style={{
                  padding: "8px 15px",
                  backgroundColor: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
                onClick={(e) => handleAddToCart(p, e)}
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
        {categoryProducts.length === 0 && (
          <p
            style={{
              textAlign: "center",
              color: "#999",
              padding: "20px",
            }}
          >
            لا توجد منتجات في هذه الفئة
          </p>
        )}
      </div>
    );
  });

  return (
    <div style={{ padding: "20px" }}>
      {/* Search */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          margin: "30px 0",
        }}
      >
        <div
          ref={searchRef}
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "600px",
          }}
        >
          <form
            onSubmit={handleSearchSubmit}
            style={{ position: "relative" }}
          >
            <input
              type="text"
              placeholder="ابحث عن فئة أو منتج..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() =>
                searchQuery.length > 1 && setShowSuggestions(true)
              }
              style={{
                width: "100%",
                padding: "15px 20px",
                borderRadius: "30px",
                border: "1px solid #dfe1e5",
                fontSize: "16px",
                boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                outline: "none",
                transition: "box-shadow 0.3s ease",
              }}
            />
            <button
              type="submit"
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4285f4"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line
                  x1="21"
                  y1="21"
                  x2="16.65"
                  y2="16.65"
                ></line>
              </svg>
            </button>
          </form>
          {showSuggestions && suggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                backgroundColor: "white",
                border: "1px solid #dfe1e5",
                borderRadius: "0 0 10px 10px",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                zIndex: 1000,
                maxHeight: "300px",
                overflowY: "auto",
              }}
            >
              {suggestions.map((item) => (
                <div
                  key={
                    item.type === "category"
                      ? item.slug
                      : item.id
                  }
                  onClick={() => handleSuggestionClick(item)}
                  style={{
                    padding: "12px 20px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    borderBottom: "1px solid #f1f1f1",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = "#f8f9fa";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = "white";
                  }}
                >
                  {item.type === "category" ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#5f6368"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ marginRight: "10px" }}
                    >
                      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path>
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#5f6368"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ marginRight: "10px" }}
                    >
                      <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        rx="2"
                        ry="2"
                      ></rect>
                      <line
                        x1="3"
                        y1="9"
                        x2="21"
                        y2="9"
                      ></line>
                    </svg>
                  )}
                  <div>
                    <div style={{ fontWeight: "bold" }}>
                      {item.type === "category"
                        ? item.name
                        : item.title}
                    </div>
                    {item.type === "product" && (
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#5f6368",
                        }}
                      >
                        {item.brand || "No Brand"} - ${item.price}
                      </div>
                    )}
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#5f6368",
                      }}
                    >
                      {item.type === "category"
                        ? "فئة"
                        : "منتج"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Slider */}
      <h1>Slider Products</h1>
      <div
        style={{
          display: "flex",
          gap: "10px",
          scrollBehavior: "smooth",
          width: "100%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            transform: `translateX(-${currentIndex * 210}px)`,
            transition: "transform 0.5s ease-in-out",
          }}
        >
          {products.map((p) => (
            <div
              key={p.id}
              style={{
                minWidth: "200px",
                marginRight: "10px",
                cursor: "pointer",
              }}
              onClick={() => navigateToProductDetails(p.id)}
            >
              <img
                src={getImageUrl(p)}
                alt={p.title}
                onError={() => handleImageError(p.id)}
                style={{
                  width: "100%",
                  height: "150px",
                  objectFit: "cover",
                  borderRadius: "6px",
                }}
              />
              <p>{p.title}</p>
            </div>
          ))}
        </div>
      </div>
       {/* Best Rated Products */}
      <div style={{ marginTop: "40px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h2>Best Rated Products</h2>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() =>
                setCurrentProductPage((prev) =>
                  Math.max(prev - 1, 0)
                )
              }
              disabled={currentProductPage === 0}
              style={{
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                backgroundColor:
                  currentProductPage === 0
                    ? "#f5f5f5"
                    : "white",
                color:
                  currentProductPage === 0 ? "#999" : "#333",
                cursor:
                  currentProductPage === 0
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              السابق
            </button>
            <button
              onClick={() =>
                setCurrentProductPage((prev) =>
                  Math.min(
                    prev + 1,
                    productPagesCount - 1
                  )
                )
              }
              disabled={
                currentProductPage === productPagesCount - 1
              }
              style={{
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                backgroundColor:
                  currentProductPage === productPagesCount - 1
                    ? "#f5f5f5"
                    : "white",
                color:
                  currentProductPage ===
                  productPagesCount - 1
                    ? "#999"
                    : "#333",
                cursor:
                  currentProductPage ===
                  productPagesCount - 1
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              التالي
            </button>
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
          }}
        >
          {getCurrentProducts().map((p) => (
            <div
              key={p.id}
              style={{
                border: "1px solid #eee",
                borderRadius: "8px",
                padding: "15px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  position: "relative",
                  height: "150px",
                  marginBottom: "10px",
                  cursor: "pointer",
                }}
                onClick={() => navigateToProductDetails(p.id)}
              >
                <img
                  src={getImageUrl(p)}
                  alt={p.title}
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    borderRadius: "6px",
                  }}
                  onError={() => handleImageError(p.id)}
                />
              </div>
              <h4 style={{ margin: "10px 0", fontSize: "16px" }}>
                {p.title}
              </h4>
              <p
                style={{
                  fontWeight: "bold",
                  color: "#007bff",
                  margin: "10px 0",
                }}
              >
                ${p.price}
              </p>
              <button
                style={{
                  padding: "8px 15px",
                  backgroundColor: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
                onClick={(e) => handleAddToCart(p, e)}
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* All Categories and Products */}
      <div style={{ marginTop: "40px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h2>جميع الفئات ({categories.length} فئة)</h2>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() =>
                setCurrentCategoryPage((prev) =>
                  Math.max(prev - 1, 0)
                )
              }
              disabled={currentCategoryPage === 0}
              style={{
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                backgroundColor:
                  currentCategoryPage === 0
                    ? "#f5f5f5"
                    : "white",
                color:
                  currentCategoryPage === 0
                    ? "#999"
                    : "#333",
                cursor:
                  currentCategoryPage === 0
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              السابق
            </button>
            <button
              onClick={() =>
                setCurrentCategoryPage((prev) =>
                  Math.min(
                    prev + 1,
                    categoryPagesCount - 1
                  )
                )
              }
              disabled={
                currentCategoryPage === categoryPagesCount - 1
              }
              style={{
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                backgroundColor:
                  currentCategoryPage === categoryPagesCount - 1
                    ? "#f5f5f5"
                    : "white",
                color:
                  currentCategoryPage ===
                  categoryPagesCount - 1
                    ? "#999"
                    : "#333",
                cursor:
                  currentCategoryPage ===
                  categoryPagesCount - 1
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              التالي
            </button>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "5px",
            marginBottom: "20px",
            flexWrap: "wrap",
          }}
        >
          {getCategoryPageNumbers().map((page) => (
            <button
              key={page}
              onClick={() => setCurrentCategoryPage(page - 1)}
              style={{
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                backgroundColor:
                  currentCategoryPage === page - 1
                    ? "#007bff"
                    : "white",
                color:
                  currentCategoryPage === page - 1
                    ? "white"
                    : "#333",
                cursor: "pointer",
              }}
            >
              {page}
            </button>
          ))}
        </div>
        {getCurrentCategories().map((category) => (
          <CategorySection 
            key={category.slug} 
            category={category} 
          />
        ))}
      </div>
    </div>
  );
}
 