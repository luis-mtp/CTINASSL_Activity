const express = require('express');
const cors = require('cors');
const connectDB = require('./components/config/dbConnect');

const UserRoutes = require('./components/controller/userController');
const ProductRoutes = require('./components/controller/productController');
const StockRoutes = require('./components/controller/stockController');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use('/users', UserRoutes);
app.use('/products', ProductRoutes);
app.use('/stock', StockRoutes);

app.get('/', (request, response) => {
    response.status(200).send("Hello");
});

app.listen(8000, error => {
    if(error) {
        console.error("Error starting server;", error);
        process.exit(1);
    }
    console.log('Server running on http://localhost: ', 8000);
})