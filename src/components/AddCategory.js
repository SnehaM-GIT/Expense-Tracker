import React, { useState } from "react";
import api from "../api";

function AddCategory({ onAdd }) {
  const [name, setName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    api.post("/categories", { name }) // backend POST
      .then(res => {
        onAdd(res.data);
        setName("");
      })
      .catch(err => console.error(err));
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Category name"
        required
      />
      <button type="submit">Add Category</button>
    </form>
  );
}

export default AddCategory;