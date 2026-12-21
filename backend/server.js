const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, )
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB error:', err));

app.use('/api/ask', require('./routes/askAI'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/learning', require('./routes/learningAI'));
app.use('/api/exchange-rates', require('./routes/exchangeRates'));

if (process.env.NODE_ENV === 'production') {
  const path = require('path');
  const build = path.resolve(__dirname, '../frontend/build');
  app.use('/api', (req, res) => res.sendStatus(404));
  app.use(express.static(build));
  app.get('/{*path}', (req, res) => res.sendFile(path.join(build, 'index.html')));
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));



