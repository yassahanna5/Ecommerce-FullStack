 /*import React, { useEffect, useState } from "react";
import { Link, Outlet, useParams, Navigate } from "react-router-dom";
import axios from "axios";

export default function Shop() {
  const [categories, setCategories] = useState([]);
  const { category } = useParams();

  useEffect(() => {
    const fetchCategories = async () => {
      let { data } = await axios.get("https://dummyjson.com/products/categories");
      setCategories(data);
    };
    fetchCategories();
  }, []);

  return (
    <div style={{ display: "flex" }}>
       <aside
        style={{
          width: "250px",
          background: "RoyalBlue",
          color: "white",
          padding: "20px",
           height: "100%", 
        }}
      >
        <h2>Categories</h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
           <li style={{ marginBottom: "10px" }}>
            <Link
              to={`/shop/all`}
              style={{ color: "white", textDecoration: "none" }}
            >
              All Products
            </Link>
          </li>

           {categories.map((cat) => (
            <li key={cat.slug || cat} style={{ marginBottom: "10px" }}>
              <Link
                to={`/shop/${cat.slug || cat}`}
                style={{ color: "white", textDecoration: "none" }}
              >
                {cat.name || cat}
              </Link>
            </li>
          ))}
        </ul>
      </aside>

       <main style={{ flex: 1, padding: "20px" }}>
         {!category && <Navigate to="/shop/all" replace />}
        <Outlet />
      </main>
    </div>
  );
}*/





















 import React, { useEffect, useState } from "react";
import { Link, Outlet, useParams, Navigate } from "react-router-dom";
import axios from "axios";

export default function Shop() {
  const [categories, setCategories] = useState([]);
  const { category } = useParams();
  const [hoveredCategory, setHoveredCategory] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      let { data } = await axios.get("https://dummyjson.com/products/categories");
      setCategories(data);
    };
    fetchCategories();
  }, []);

  return (
    <div style={{ 
      display: "flex", 
      minHeight: "100vh",
      backgroundColor: "#f5f7fa",
      position: "relative"
    }}>
      <aside
        style={{
          width: "280px",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          padding: "30px 20px",
          boxShadow: "2px 0 10px rgba(0,0,0,0.1)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div style={{
          position: "absolute",
          top: "-50%",
          right: "-50%",
          width: "200%",
          height: "200%",
          background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)",
          transform: "rotate(45deg)"
        }} />
        
        <h2 style={{
          fontSize: "24px",
          marginBottom: "30px",
          paddingBottom: "15px",
          borderBottom: "2px solid rgba(255,255,255,0.2)",
          position: "relative",
          zIndex: 1
        }}>
          Categories
        </h2>
        
        <ul style={{ 
          listStyle: "none", 
          padding: 0,
          position: "relative",
          zIndex: 1
        }}>
          <li style={{ marginBottom: "8px" }}>
            <Link
              to={`/shop/all`}
              style={{
                color: "white",
                textDecoration: "none",
                display: "block",
                padding: "12px 15px",
                borderRadius: "8px",
                transition: "all 0.3s ease",
                background: category === 'all' ? "rgba(255,255,255,0.2)" : "transparent",
                ":hover": {
                  background: "rgba(255,255,255,0.15)",
                  transform: "translateX(5px)"
                }
              }}
            >
              All Products
            </Link>
          </li>

          {categories.map((cat) => (
            <li key={cat.slug || cat} style={{ marginBottom: "8px" }}>
              <Link
                to={`/shop/${cat.slug || cat}`}
                style={{
                  color: "white",
                  textDecoration: "none",
                  display: "block",
                  padding: "12px 15px",
                  borderRadius: "8px",
                  transition: "all 0.3s ease",
                  background: (category === (cat.slug || cat)) ? "rgba(255,255,255,0.2)" : "transparent",
                  ":hover": {
                    background: "rgba(255,255,255,0.15)",
                    transform: "translateX(5px)"
                  }
                }}
                onMouseEnter={() => setHoveredCategory(cat.slug || cat)}
                onMouseLeave={() => setHoveredCategory(null)}
              >
                {cat.name || cat}
                {hoveredCategory === (cat.slug || cat) && (
                  <span style={{ 
                    float: "left",
                    transition: "transform 0.3s ease"
                  }}>
                    →
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      <main style={{ 
        flex: 1, 
        padding: "30px",
        background: "#f5f7fa"
      }}>
        {!category && <Navigate to="/shop/all" replace />}
        <Outlet />
      </main>
    </div>
  );
}
