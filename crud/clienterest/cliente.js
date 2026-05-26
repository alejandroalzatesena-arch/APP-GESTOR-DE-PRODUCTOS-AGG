const API_URL = "http://localhost:8080/productos";

// Cargar todos los productos al iniciar
async function cargarProductos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Error al obtener productos");
        
        const productos = await response.json();

        const tbody = document.querySelector("#tablaProductos tbody");
        tbody.innerHTML = "";

        productos.forEach(p => {
            const fila = document.createElement("tr");
            fila.innerHTML = `
                <td>${p.id}</td>
                <td><strong>${p.codigo}</strong></td>
                <td>${p.nombre}</td>
                <td>$${parseFloat(p.precio).toLocaleString('es-CO')}</td>
                <td>${p.cantidad}</td>
                <td>
                    <span class="badge ${p.estado ? 'bg-success' : 'bg-secondary'}">
                        ${p.estado ? 'Activo' : 'Inactivo'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-warning btn-sm me-2" onclick="editar(${p.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="eliminar(${p.id})">Eliminar</button>
                </td>
            `;
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error("Error cargando productos:", error);
        alert("No se pudo conectar con el servidor. Verifique que el backend esté corriendo.");
    }
}

// Guardar o Actualizar producto
document.getElementById("formProducto").addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("id").value.trim();
    const producto = {
        codigo: document.getElementById("codigo").value.trim(),
        nombre: document.getElementById("nombre").value.trim(),
        descripcion: document.getElementById("descripcion").value.trim(),
        precio: parseFloat(document.getElementById("precio").value),
        cantidad: parseInt(document.getElementById("cantidad").value),
        estado: document.getElementById("estado").value === "true"
    };

    try {
        if (id) {
            // Actualizar
            await fetch(`${API_URL}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(producto)
            });
            alert("Producto actualizado correctamente");
        } else {
            // Crear nuevo
            await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(producto)
            });
            alert("Producto guardado correctamente");
        }

        limpiarFormulario();
        cargarProductos();
    } catch (error) {
        console.error(error);
        alert("Error al guardar el producto");
    }
});

// Eliminar producto
async function eliminar(id) {
    if (confirm("¿Estás seguro de eliminar este producto?")) {
        try {
            await fetch(`${API_URL}/${id}`, { method: "DELETE" });
            alert("Producto eliminado correctamente");
            cargarProductos();
        } catch (error) {
            alert("Error al eliminar el producto");
        }
    }
}

// Editar producto
async function editar(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error("Producto no encontrado");
        
        const p = await response.json();

        document.getElementById("id").value = p.id;
        document.getElementById("codigo").value = p.codigo;
        document.getElementById("nombre").value = p.nombre;
        document.getElementById("descripcion").value = p.descripcion || "";
        document.getElementById("precio").value = p.precio;
        document.getElementById("cantidad").value = p.cantidad;
        document.getElementById("estado").value = p.estado;
    } catch (error) {
        alert("Error al cargar los datos del producto");
    }
}

// Limpiar formulario
function limpiarFormulario() {
    document.getElementById("formProducto").reset();
    document.getElementById("id").value = "";
}

// Cargar productos cuando se carga la página
window.onload = cargarProductos;