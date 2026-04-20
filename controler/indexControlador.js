const controller = {};
const moment = require('moment');

controller.registroU = async (req, res) => {
    console.log(req.db);
    const datosUsuarios = {
        email: req.body.email,
        name: req.body.name,
        apellidos: req.body.apellidos,
        password: req.body.password,
        role_id: 3
    };

    try {
        let passwordHash = await req.bcrypt.hash(datosUsuarios.password, 10);
        datosUsuarios.password = passwordHash;

        req.db.query('SELECT * FROM users WHERE email = ?', datosUsuarios.email, async (err, result) => {
            if (err) {
                console.error(err);
                req.flash('error_msg', 'Error al verificar el correo electrónico en la base de datos');
                res.redirect('/registro.ejs');
                return;
            }

            if (result.length > 0) {
                req.flash('error_msg', 'El correo electrónico ya está registrado');
                res.redirect('/registro.ejs');
                return;
            }

            req.db.query('INSERT INTO users SET ?', datosUsuarios, async (err, result) => {
                if (err) {
                    console.error(err);
                    req.flash('error_msg', 'Error al registrar el usuario en la base de datos');
                    res.redirect('/registro.ejs');
                    return;
                }
                
                console.log('¡Registro exitoso!');
                req.flash('success_msg', 'Registro exitoso. Ahora puedes iniciar sesión.');
                res.redirect('/login.ejs');
            });
        });

    } catch (error) {
        console.error('Error al hashear la contraseña:', error);
        req.flash('error_msg', 'Error al hashear la contraseña');
        res.redirect('/registro.ejs');
    }
};

controller.loginS = async (req, res) => {
    const datosLogin = {
        email: req.body.email,
        password: req.body.password,
    };

    req.db.query('SELECT * FROM users WHERE email = ?', datosLogin.email, async (err, result) => {
        if (err) {
            req.flash('error_msg', 'Error al verificar el correo electrónico en la base de datos');
            res.redirect('/login.ejs');
            return;
        }
        if (result.length === 0) {
            req.flash('error_msg', 'El correo electrónico no existe');
            res.redirect('/login.ejs');
            return;
        }
        const passwordHash = result[0].password;
        const passwordMatch = await req.bcrypt.compare(datosLogin.password, passwordHash);

        if (!passwordMatch) {
            req.flash('error_msg', 'Contraseña incorrecta');
            res.redirect('/login.ejs');
            return;
        }

        const user = result[0];
        req.body.userId = user.id; // Almacena el ID del usuario en la sesión
        if (user.role_id === 2) {
            console.log('Inicio de sesión exitoso');
            req.flash('success_msg', 'Inicio de sesión exitoso');
            res.redirect('/principal.ejs');
        } else if (user.role_id === 1) {
            res.redirect('/vistaAdmin.ejs');
        } else if (user.role_id === 3) {
            console.log('Inicio de sesión exitoso como usuario con rol 3');
            req.flash('success_msg', 'Inicio de sesión exitoso como usuario con rol 3');
            res.redirect('/vistaRol3.ejs');  // Cambia '/vistaRol3.ejs' por la vista correspondiente para el rol 3
        } else {
            req.flash('error_msg', 'Rol de usuario no permitido');
            res.redirect('/login.ejs');
        }
        
    });
};




controller.fisi = (req, res) => {
    req.db.query('SELECT * FROM citas', (err, result) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error obteniendo citas');
        } else {
            // Formatear las fechas antes de enviarlas a la vista
            result.forEach(cita => {
                cita.fecha_nacimiento = moment(cita.fecha_nacimiento).format('YYYY-MM-DD');
                cita.fecha_cita = moment(cita.fecha_cita).format('YYYY-MM-DD');
                cita.hora_cita = moment(cita.hora_cita, 'HH:mm:ss').format('HH:mm');
            });
            res.render('fisio.ejs', { data: result });
        }
    });
};

controller.formularioF = (req, res) => {
    // Obtener los datos del formulario de registro desde req.body
    const datosCita = {
        nombre: req.body.nombre,
        apellido_paterno: req.body.apellido_paterno,
        apellido_materno: req.body.apellido_materno,
        fecha_nacimiento: req.body.fecha_nacimiento,
        fecha_cita: req.body.fecha_cita,
        hora_cita: req.body.hora_cita,
        motivo: req.body.motivo
    };

    req.db.query('INSERT INTO citas SET ?', datosCita, (err, result) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error al registrar la cita en la base de datos');
            return;
        }
        console.log('¡Cita registrada!');
        res.render('fisioterapeuta');
    });
};


// En tu archivo de controladores
controller.eliminarCita = (req, res) => {
    const id = req.params.id;
    req.db.query('DELETE FROM citas WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error eliminando cita');
        } else {
            res.redirect('/fisio.ejs');
        }
    });
};



controller.actualizarCita = (req, res) => {
    const id = req.params.id;
    const updatedCita = req.body;    
    req.db.query('UPDATE citas SET ? WHERE id = ?', [updatedCita, id], (err, result) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error al actualizar la cita');
        } else {
            res.redirect('/fisio.ejs');
            
        }
    });
};

controller.searchU = async (req, res) => {
    const termino = req.body.termino;
    const query = 'SELECT * FROM citas WHERE nombre LIKE ? OR apellido_paterno LIKE ? OR apellido_materno LIKE ?';
    const searchTerm = '%' + termino + '%';

    req.db.query(query, [searchTerm, searchTerm, searchTerm], (err, result) => {
        if (err) {
            console.error(err);
            res.status(500).json({ error: 'Error al buscar la cita del usuario' });
        } else {
            res.json(result); // Envia los resultados como JSON
        }
    });
};



module.exports = controller;

