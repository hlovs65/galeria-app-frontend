import React, { useState } from "react";
import "./AddImageForm.css";
import { API_BASE_URL } from "../config/apiConfig.js";
import { useAuth } from "../hooks/useAuth.js"; // Para usar el boton de agragar imagen

const AddImageForm = ({ onImageAdd }) => {
  const { user } = useAuth(); // Obtener el usuario autenticado
  const puedeGestionar = user && user.role === 'admin'; // Verifica si el usuario tiene rol de admin

  // Estado para almacenar la imagen seleccionada
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false); // Estado para controlar el envío del formulario y evitar envíos múltiples 

  if (!puedeGestionar) {
    return (
      <div className="alert-denied">
        No tienes permisos para agregar imágenes.
      </div>
    ); // No renderiza el formulario si no tiene permisos
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) {
      return; // Evita envíos múltiples
    }

    // 1. Preparar los datos con FormData
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("image", imageFile); // 'image' debe coincidir con el nombre del campo en el backend

    const API_URL = `${API_BASE_URL}/api/images`; // Endpoint para obtener las imágenes


    try {
      setIsSubmitting(true); // Establece el estado de envío a true para evitar envíos múltiples    

      // 2. Enviar la solicitud POST al backend
      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });
      if (response.ok) {
        const addedImage = await response.json();
        if (response.status === 201) { // Verifica si la imagen fue creada exitosamente
          // 3. Actualizar el estado en el componente padre
          onImageAdd(addedImage);
          setTitle("");
          setDescription("");
          setImageFile(null);
          alert("Imagen agregada exitosamente");
        } else {
          alert("Imagen duplicada. No se agregará a la galería."); // Para depuración
        }
      } else {
        alert("Error al agregar la imagen, intente nuevamente");
      }
    } catch (error) {
      console.error("Error de red:", error);
      alert("Error de red al agregar la imagen");
    } finally {
      setIsSubmitting(false); // Restablece el estado de envío (sea cual sea el resultado) para permitir nuevos envíos  
    }
  };

  return (
    <form onSubmit={handleSubmit} className="add-image-form">
      <h3>Agregar Nueva Imagen</h3>
          <div className="form-group">
            <label>Título:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={isSubmitting} // Deshabilita el campo de título mientras se está enviando el formulario 
            />
          </div>
          <div className="form-group">
            <label>Descripción:</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              disabled={isSubmitting} // Deshabilita el campo de descripción mientras se está enviando el formulario
            />
          </div>
          <div className="form-group">
            <label>Archivo de Imagen:</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              required
              disabled={isSubmitting} // Deshabilita el campo de archivo mientras se está enviando el formulario
            />
          </div>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : "Agregar Imagen"}
          </button>
    </form>
  );
};

export default AddImageForm;
