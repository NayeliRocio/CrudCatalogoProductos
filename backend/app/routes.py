from flask import Blueprint, request, jsonify
from bson import ObjectId
from bson.errors import InvalidId
from app.database import db

productos_bp = Blueprint('productos', __name__)

productos_collection = db["productos"]


def producto_json(producto):
    return {
        "id": str(producto["_id"]),
        "nombre": producto.get("nombre", ""),
        "precio": producto.get("precio", 0),
        "descripcion": producto.get("descripcion", ""),
        "stock": producto.get("stock", 0),
        "favorito": producto.get("favorito", False)
    }


@productos_bp.route('/productos', methods=['GET'])
def listar_productos():
    nombre = request.args.get('nombre')

    filtro = {}
    if nombre:
        filtro = {"nombre": {"$regex": nombre, "$options": "i"}}

    productos = productos_collection.find(filtro)

    return jsonify([producto_json(p) for p in productos])


@productos_bp.route('/productos', methods=['POST'])
def agregar_producto():
    data = request.json

    if not data:
        return jsonify({"mensaje": "No se enviaron datos"}), 400

    nombre = data.get("nombre", "").strip()
    precio = data.get("precio")
    descripcion = data.get("descripcion", "").strip()
    stock = data.get("stock", 0)
    favorito = data.get("favorito", False)

    if not nombre:
        return jsonify({"mensaje": "El nombre es obligatorio"}), 400

    if len(nombre) < 3:
        return jsonify({"mensaje": "El nombre debe tener mínimo 3 caracteres"}), 400

    if precio is None or float(precio) <= 0:
        return jsonify({"mensaje": "El precio debe ser mayor a 0"}), 400

    if not descripcion:
        return jsonify({"mensaje": "La descripción es obligatoria"}), 400

    if len(descripcion) < 10:
        return jsonify({"mensaje": "La descripción debe tener mínimo 10 caracteres"}), 400

    if int(stock) < 0:
        return jsonify({"mensaje": "El stock no puede ser negativo"}), 400

    nuevo = {
        "nombre": nombre,
        "precio": float(precio),
        "descripcion": descripcion,
        "stock": int(stock),
        "favorito": bool(favorito)
    }

    resultado = productos_collection.insert_one(nuevo)

    return jsonify({
        "mensaje": "Producto agregado",
        "id": str(resultado.inserted_id)
    }), 201


@productos_bp.route('/productos/<id>', methods=['PUT'])
def modificar_producto(id):
    try:
        data = request.json

        if not data:
          return jsonify({"mensaje": "No se enviaron datos"}), 400

        nombre = data.get("nombre", "").strip()
        precio = data.get("precio")
        descripcion = data.get("descripcion", "").strip()
        stock = data.get("stock", 0)
        favorito = data.get("favorito", False)

        if not nombre:
            return jsonify({"mensaje": "El nombre es obligatorio"}), 400

        if len(nombre) < 3:
            return jsonify({"mensaje": "El nombre debe tener mínimo 3 caracteres"}), 400

        if precio is None or float(precio) <= 0:
            return jsonify({"mensaje": "El precio debe ser mayor a 0"}), 400

        if not descripcion:
            return jsonify({"mensaje": "La descripción es obligatoria"}), 400

        if len(descripcion) < 10:
            return jsonify({"mensaje": "La descripción debe tener mínimo 10 caracteres"}), 400

        if int(stock) < 0:
            return jsonify({"mensaje": "El stock no puede ser negativo"}), 400

        resultado = productos_collection.update_one(
            {"_id": ObjectId(id)},
            {"$set": {
                "nombre": nombre,
                "precio": float(precio),
                "descripcion": descripcion,
                "stock": int(stock),
                "favorito": bool(favorito)
            }}
        )

        if resultado.matched_count == 0:
            return jsonify({"mensaje": "Producto no encontrado"}), 404

        return jsonify({"mensaje": "Producto modificado"})

    except InvalidId:
        return jsonify({"mensaje": "ID inválido"}), 400


@productos_bp.route('/productos/<id>', methods=['DELETE'])
def eliminar_producto(id):
    try:
        resultado = productos_collection.delete_one({"_id": ObjectId(id)})

        if resultado.deleted_count == 0:
            return jsonify({"mensaje": "Producto no encontrado"}), 404

        return jsonify({"mensaje": "Producto eliminado"})

    except InvalidId:
        return jsonify({"mensaje": "ID inválido"}), 400