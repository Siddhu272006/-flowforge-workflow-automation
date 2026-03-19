const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',       require('./routes/authRoutes'));
app.use('/api/workflows',  require('./routes/workflowRoutes'));
app.use('/api/rules',      require('./routes/ruleRoutes'));
app.use('/api/process',    require('./routes/processRoutes'));
app.use('/api/tasks',      require('./routes/taskRoutes'));
app.use('/api/leave',      require('./routes/leaveRoutes'));
app.use('/api/dashboard',  require('./routes/dashboardRoutes'));

app.get('/', (req, res) => res.json({ message: 'FlowForge API running' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));