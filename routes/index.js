var express = require('express');
var router = express.Router();
const controller = require('../controler/indexControlador');

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('login', { title: 'AppDIF-Huetamo' });
});

/* Ruta del login al registro del usuario */
router.get('/registro.ejs', (req, res) => {
  res.render('registro');
});

/* Ruta del registro de usuario al login */
router.get('/login.ejs', (req, res) => {
  res.render('login');
});

//ruta POST para el registro de usuarios
router.post('/registroU', controller.registroU);

//ruta POST para el inicio de sesion 
router.post('/loginS', controller.loginS);
 

router.get('/asesoramiento_Juridico.ejs', (req, res) => {
  res.render('asesoramiento_Juridico');
});

/* Ruta del registro de usuario al login */
router.get('/dentista.ejs', (req, res) => {
  res.render('dentista');
});

/* Ruta del registro de usuario al login */
router.get('/fisioterapeuta.ejs', (req, res) => {
  res.render('fisioterapeuta');
});

/* Ruta del registro de usuario al login */
router.get('/medico.ejs', (req, res) => {
  res.render('medico');
});

/* Ruta del registro de usuario al login */
router.get('/psicologia.ejs', (req, res) => {
  res.render('psicologia');
});


/* Ruta del registro de usuario al login */
router.get('/dentista.ejs', (req, res) => {
  res.render('dentista');
});

router.get('/principal.ejs', (req, res) => {
  res.render('principal');
});

router.post('/formularioF', controller.formularioF);

router.get('/vistaAdmin.ejs', (req, res) => {
    res.render('vistaAdmin');
});
router.get('/organigrama.ejs', (req, res) => {
  res.render('organigrama');
});

router.get('/campanias.ejs', (req, res) => {
  res.render('campanias');
});

router.get('/vistaRol3.ejs', (req, res) => {
  res.render('vistaRol3');
});

router.get('/fisio.ejs', controller.fisi);


router.post('/actualizarCita/:id', controller.actualizarCita);

// En tu archivo de rutas
router.get('/eliminarA/:id', controller.eliminarCita);


router.get('/perfilUsuario.ejs', (req, res) => {
  const userId = req.body.userId;
  if (userId) {
      req.getConnection((err, conn) => {
          if (err) {
              res.status(500).send('Error de conexión a la base de datos');
              return;
          }
          controller.mostrarPerfilUsuario(req, res, conn);
      });
  } else {
      res.redirect('/login');
  }
});

router.post('/search', controller.searchU);

module.exports = router;