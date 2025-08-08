# Backend Loomy - Educational 3D Learning Platform

A comprehensive backend system for an educational platform that integrates **OpenAI's Point-E** for 3D model generation, GPT-4 for content summarization, and advanced NLP processing for personalized learning experiences.

## 🚀 Features

### Core Functionality
- **Student Grade Management** - Track and manage student grade selections (1-12)
- **Educational Prompt Generation** - AI-powered prompts tailored to grade levels
- **3D Model Generation** - Point-E integration for text-to-3D model creation
- **Content Summarization** - GPT-4 powered summaries with Redis caching
- **NLP Pipeline** - Elasticsearch-based concept extraction and analysis
- **What-If Scenarios** - Interactive educational simulations
- **Physics Simulations** - Real-time physics calculations with Cannon.js
- **Student Dashboard** - Comprehensive learning analytics

### Technology Stack
- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL with JSONB support
- **Caching**: Redis for performance optimization
- **AI/ML**: 
  - **Point-E** for 3D model generation ([GitHub](https://github.com/openai/point-e))
  - **GPT-4** for content summarization and scenario generation
  - **Elasticsearch** for NLP and concept extraction
- **Physics**: Cannon.js for educational simulations
- **3D Graphics**: Three.js for model visualization

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- Redis 6+
- Python 3.8+ (for Point-E)
- Elasticsearch 7+ (optional)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd backend_loomy
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables
Copy the example environment file and configure your settings:
```bash
cp env.example .env
```

Edit `.env` with your configuration:
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/loomy_db

# Redis Configuration
REDIS_URL=redis://localhost:6379

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Elasticsearch Configuration
ELASTICSEARCH_URL=http://localhost:9200

# Point-E Configuration
POINT_E_MODEL_PATH=/path/to/point-e/models
POINT_E_CACHE_DIR=/path/to/point-e/cache
```

### 4. Install Point-E
```bash
# Clone Point-E repository
git clone https://github.com/openai/point-e.git
cd point-e
pip install -e .

# Install Point-E models
python -m point_e.models.download
```

### 5. Set Up Database
```bash
# Create PostgreSQL database
createdb loomy_db

# The application will automatically create tables on startup
```

### 6. Start Services
```bash
# Start Redis
redis-server

# Start Elasticsearch (optional)
elasticsearch

# Start the application
npm start
```

## 🏗️ Project Structure

```
backend_loomy/
├── controllers/           # API controllers
│   ├── gradeController.js
│   ├── promptController.js
│   ├── pointEController.js    # Point-E integration
│   ├── summarizeController.js
│   ├── nlpController.js
│   ├── whatIfController.js
│   ├── simulationController.js
│   ├── dashboardController.js
│   └── ...
├── services/             # Business logic services
│   ├── pointEService.js      # Point-E integration
│   ├── openaiService.js      # GPT-4 integration
│   ├── elasticsearchService.js
│   ├── redisService.js
│   ├── dbService.js
│   └── ...
├── routes/               # API routes
│   └── api.js
├── app.js               # Main application
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Student Management
- `POST /api/select-grade` - Select student grade
- `GET /api/student/:studentId/grade` - Get student grade

### 3D Model Generation (Point-E)
- `POST /api/point-e/text-to-3d` - Generate 3D model from text
- `POST /api/point-e/pointcloud-to-mesh` - Convert point cloud to mesh
- `GET /api/point-e/models/:modelId` - Get 3D model by ID

### Content Processing
- `POST /api/summarize` - Generate educational summaries (GPT-4)
- `POST /api/nlp-pipeline` - Run NLP analysis
- `POST /api/prompt/generate` - Generate educational prompts

### Simulations
- `POST /api/what-if-scenario` - Generate educational scenarios
- `POST /api/update-simulation` - Update physics simulations

### Dashboard
- `GET /api/dashboard` - Get student dashboard data
- `GET /api/display-options` - Get display preferences

## 🎯 Point-E Integration

The system integrates **OpenAI's Point-E** for generating 3D educational models:

### Key Features
- **Text-to-3D Generation**: Convert educational descriptions to 3D point clouds
- **Mesh Conversion**: Convert point clouds to detailed meshes
- **Grade-Appropriate Models**: Adjust model complexity based on student grade
- **Educational Context**: Optimize models for learning objectives

### Example Usage
```javascript
// Generate 3D model for educational content
const response = await fetch('/api/point-e/text-to-3d', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: "A simple atom with nucleus and orbiting electrons",
    grade: 8,
    subject: "Science",
    topic: "Atomic Structure"
  })
});

const model = await response.json();
// model.data contains the 3D point cloud data
```

## 🤖 AI/ML Features

### GPT-4 Integration
- **Educational Summaries**: Age-appropriate content summarization
- **Scenario Generation**: Interactive what-if scenarios
- **Concept Analysis**: Extract learning objectives and key concepts

### NLP Pipeline
- **Concept Extraction**: Identify key educational concepts
- **Content Analysis**: Analyze syllabus and educational content
- **Related Content**: Find similar educational materials

### Caching Strategy
- **Redis Caching**: Cache summaries, models, and NLP results
- **Performance Optimization**: Reduce API calls and processing time
- **Smart Invalidation**: Intelligent cache management

## 🔧 Configuration

### Point-E Configuration
```javascript
// Point-E service configuration
const pointEConfig = {
  modelSize: 'base',        // 'small', 'base', 'large'
  numPoints: 2048,          // Point cloud density
  guidanceScale: 3.0,       // Generation guidance
  numSteps: 64              // Generation steps
};
```

### Grade-Based Adjustments
```javascript
// Automatic adjustments based on grade level
const gradeConfig = {
  modelSize: grade <= 5 ? 'small' : grade <= 8 ? 'base' : 'large',
  numPoints: grade <= 5 ? 1024 : grade <= 8 ? 2048 : 4096,
  maxTokens: grade <= 5 ? 200 : grade <= 8 ? 300 : 500
};
```

## 🧪 Testing

### Run Tests
```bash
npm test
```

### API Testing
```bash
# Test Point-E integration
curl -X POST http://localhost:3000/api/point-e/text-to-3d \
  -H "Content-Type: application/json" \
  -d '{"text":"A simple cube","grade":5,"subject":"Math","topic":"Geometry"}'

# Test summarization
curl -X POST http://localhost:3000/api/summarize \
  -H "Content-Type: application/json" \
  -d '{"content":"Your educational content here","grade":8,"subject":"Science"}'
```

## 📊 Performance

### Caching Strategy
- **Summaries**: 2-hour TTL with grade/subject context
- **3D Models**: 1-hour TTL for generated models
- **NLP Results**: 30-minute TTL for analysis results

### Database Optimization
- **JSONB Storage**: Efficient storage of complex data structures
- **Indexed Queries**: Optimized database queries
- **Connection Pooling**: Efficient database connections

## 🔒 Security

- **Input Validation**: Comprehensive request validation
- **Error Handling**: Secure error responses
- **Environment Variables**: Secure configuration management
- **CORS Configuration**: Cross-origin request handling

## 🚀 Deployment

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Setup
```bash
# Production environment variables
NODE_ENV=production
DATABASE_URL=your_production_db_url
REDIS_URL=your_production_redis_url
OPENAI_API_KEY=your_production_openai_key
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **OpenAI Point-E**: For 3D model generation capabilities
- **OpenAI GPT-4**: For advanced text generation and analysis
- **Elasticsearch**: For powerful search and NLP capabilities
- **Three.js**: For 3D graphics and visualization
- **Cannon.js**: For physics simulations

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

---

**Built with ❤️ for educational innovation**
