package com.alzateg.crud.service;

import com.alzateg.crud.dto.ProductoDto;
import com.alzateg.crud.entity.Producto;
import com.alzateg.crud.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductoService {

    private final ProductoRepository repository;

    public ProductoService(ProductoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ProductoDto> listarTodos() {
        return repository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProductoDto obtenerPorId(Long id) {
        return repository.findById(id)
                .map(this::convertToDto)
                .orElse(null);
    }

    @Transactional
    public ProductoDto guardar(ProductoDto dto) {
        validarProducto(dto);

        if (repository.findByCodigo(dto.getCodigo()).isPresent()) {
            throw new IllegalArgumentException("El código del producto ya existe");
        }

        Producto producto = new Producto(
                dto.getCodigo(),
                dto.getNombre(),
                dto.getDescripcion(),
                dto.getPrecio(),
                dto.getCantidad(),
                dto.getEstado() != null ? dto.getEstado() : true
        );

        Producto saved = repository.save(producto);
        return convertToDto(saved);
    }

    @Transactional
    public ProductoDto actualizar(Long id, ProductoDto dto) {
        Producto producto = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado con ID: " + id));

        validarProducto(dto);

        producto.setNombre(dto.getNombre());
        producto.setDescripcion(dto.getDescripcion());
        producto.setPrecio(dto.getPrecio());
        producto.setCantidad(dto.getCantidad());
        if (dto.getEstado() != null) producto.setEstado(dto.getEstado());

        Producto updated = repository.save(producto);
        return convertToDto(updated);
    }

    @Transactional
    public void eliminar(Long id) {
        repository.deleteById(id);
    }

    private void validarProducto(ProductoDto dto) {
        if (dto.getNombre() == null || dto.getNombre().trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre no puede estar vacío");
        }
        if (dto.getPrecio() == null || dto.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("El precio no puede ser negativo");
        }
        if (dto.getCantidad() == null || dto.getCantidad() < 0) {
            throw new IllegalArgumentException("La cantidad no puede ser negativa");
        }
    }

    private ProductoDto convertToDto(Producto p) {
        return new ProductoDto(p.getId(), p.getCodigo(), p.getNombre(),
                p.getDescripcion(), p.getPrecio(), p.getCantidad(), p.getEstado());
    }
}