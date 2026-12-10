const app = require('./app');
const config = require('./config');

app.listen(config.port, () => console.log(`Biblioteca Personal escuchando en http://localhost:${config.port} (${config.env})`));
