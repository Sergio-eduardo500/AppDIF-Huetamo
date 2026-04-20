const helpers = {};

helpers.isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
       
        return next();
    }
    req.flash('error_msg', 'No autorizaado!');
    res.redirect('/login.ejs');
};

module.exports = helpers;
