const mongoose = require('mongoose');

const esquemaUsuario = new mongoose.Schema({
    nombre:{
        type:String,
        required:true,
        trim:true,
        minlength:2
    },
    apellido1:{
        type:String,
        required:true,
        minlength:2
    },
    apellido2:{
        type:String,
        required:true,
        minlength:2
    },
    nombreUsuario:{
        type:String,
        required:true,
        minlength:4
    },
    correo:{
        type:String,
        required:true,
        trim:true,
        lowercase:true,
        match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    pass:{
        type:String,
        required:true,
        minlength:8
    },
    rol:{
        type:String,
        default:'Cliente'   // igual que los usuarios que ya están en la base
    },
    fechaRegistro:{
        type:Date,
        required:true,
        default:Date.now   
    }
});

const Usuario = mongoose.model('Usuario', esquemaUsuario);

 module.exports = Usuario;