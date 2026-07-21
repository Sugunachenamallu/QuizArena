const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Question = require('./models/Question');
require('dotenv').config();

const connUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quizverse';

const categories = [
  { name: 'JavaScript', description: 'Web development logic, asynchronous operations, and browser APIs.', icon: 'Code' },
  { name: 'Python', description: 'General scripting, machine learning, data processing, and scripting syntax.', icon: 'Terminal' },
  { name: 'Java', description: 'Object-oriented patterns, classes, multithreading, and systems design.', icon: 'Coffee' },
  { name: 'C++', description: 'High-performance computing, pointer controls, and systems programming.', icon: 'Cpu' },
  { name: 'SQL', description: 'Structured query language, table relationships, aggregates, and joins.', icon: 'Database' },
  { name: 'DBMS', description: 'Database management concepts, transactions, ACID, and normal forms.', icon: 'Server' },
  { name: 'Operating Systems', description: 'Kernel architecture, scheduling, page replacement, and memory mappings.', icon: 'Layers' },
  { name: 'Computer Networks', description: 'OSI layers, TCP/UDP protocols, routing protocols, and IP routing.', icon: 'Globe' },
  { name: 'General Knowledge', description: 'World facts, history, geographics, and general culture.', icon: 'BookOpen' },
  { name: 'AI', description: 'Artificial Intelligence, search heuristics, NLP, and agent reasoning.', icon: 'Brain' },
  { name: 'Movies', description: 'Cinema history, pop culture, actors, directors, and famous quotes.', icon: 'Film' },
  { name: 'Sports', description: 'Global sports, rules, players, records, and championships.', icon: 'Trophy' }
];

const questions = [
  // JavaScript
  {
    category: 'JavaScript',
    difficulty: 'Easy',
    questionType: 'multiple-choice',
    questionText: 'Which keyword is used to declare a block-scoped variable in modern JavaScript?',
    options: ['var', 'let', 'set', 'declare'],
    correctAnswer: 'let',
    explanation: 'The let keyword declares a block-scoped local variable, whereas var is function-scoped.'
  },
  {
    category: 'JavaScript',
    difficulty: 'Medium',
    questionType: 'code-output',
    questionText: 'What is the output of the following code snippet?',
    codeSnippet: `console.log(typeof null);`,
    options: ['null', 'object', 'undefined', 'error'],
    correctAnswer: 'object',
    explanation: 'In JavaScript, typeof null returns "object", which is a historical bug in the language.'
  },
  {
    category: 'JavaScript',
    difficulty: 'Hard',
    questionType: 'multiple-choice',
    questionText: 'What does the promise status become when reject() is called?',
    options: ['resolved', 'fulfilled', 'rejected', 'pending'],
    correctAnswer: 'rejected',
    explanation: 'Calling reject() changes the Promise state from pending to rejected.'
  },
  {
    category: 'JavaScript',
    difficulty: 'Easy',
    questionType: 'true-false',
    questionText: 'JavaScript is a single-threaded language.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'JavaScript runs on a single main thread, using an event loop to handle asynchronous tasks.'
  },
  {
    category: 'JavaScript',
    difficulty: 'Medium',
    questionType: 'fill-in-blank',
    questionText: 'Which array method adds one or more elements to the end of an array and returns the new length?',
    correctAnswer: 'push',
    explanation: 'The push() method appends elements to the end of an array.'
  },

  // Python
  {
    category: 'Python',
    difficulty: 'Easy',
    questionType: 'multiple-choice',
    questionText: 'What is the correct syntax to output "Hello World" in Python?',
    options: ['echo("Hello World")', 'print("Hello World")', 'console.log("Hello World")', 'System.out.println("Hello World")'],
    correctAnswer: 'print("Hello World")',
    explanation: 'Python uses the built-in print() function to write output to the console.'
  },
  {
    category: 'Python',
    difficulty: 'Medium',
    questionType: 'code-output',
    questionText: 'What is the output of the following Python expression?',
    codeSnippet: `my_list = [1, 2, 3]
print(my_list * 2)`,
    options: ['[2, 4, 6]', '[1, 2, 3, 1, 2, 3]', '[1, 2, 3, 2]', 'TypeError'],
    correctAnswer: '[1, 2, 3, 1, 2, 3]',
    explanation: 'Multiplying a list by an integer in Python duplicates/repeats the list items.'
  },
  {
    category: 'Python',
    difficulty: 'Medium',
    questionType: 'fill-in-blank',
    questionText: 'Which keyword is used to start a function definition block in Python?',
    correctAnswer: 'def',
    explanation: 'In Python, def is used to define functions.'
  },

  // SQL & DBMS
  {
    category: 'SQL',
    difficulty: 'Easy',
    questionType: 'multiple-choice',
    questionText: 'Which SQL statement is used to retrieve data from a database?',
    options: ['GET', 'SELECT', 'EXTRACT', 'OPEN'],
    correctAnswer: 'SELECT',
    explanation: 'The SELECT statement is the standard command used to query database records.'
  },
  {
    category: 'DBMS',
    difficulty: 'Hard',
    questionType: 'multiple-choice',
    questionText: 'Which database normalization normal form requires eliminating partial dependencies on the primary key?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    correctAnswer: '2NF',
    explanation: 'Second Normal Form (2NF) requires that the table is in 1NF and no non-prime attribute is dependent on any proper subset of any candidate key.'
  },
  {
    category: 'DBMS',
    difficulty: 'Medium',
    questionType: 'true-false',
    questionText: 'In ACID properties of database transactions, the "C" stands for Consistency.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Consistency ensures that a database transaction must only change affected data in allowed ways.'
  },

  // Operating Systems & Networks
  {
    category: 'Operating Systems',
    difficulty: 'Medium',
    questionType: 'multiple-choice',
    questionText: 'What is a deadlock condition where processes hold resources while waiting for other allocated resources?',
    options: ['Mutual Exclusion', 'Hold and Wait', 'No Preemption', 'Circular Wait'],
    correctAnswer: 'Hold and Wait',
    explanation: 'Hold and Wait is a condition where a process must be holding at least one resource and requesting additional resources that are being held by other processes.'
  },
  {
    category: 'Computer Networks',
    difficulty: 'Hard',
    questionType: 'multiple-choice',
    questionText: 'Which layer of the OSI model is responsible for routing packets across different network domains?',
    options: ['Data Link Layer', 'Transport Layer', 'Network Layer', 'Session Layer'],
    correctAnswer: 'Network Layer',
    explanation: 'The Network Layer handles logical addressing and packet routing (e.g. IP routers).'
  },

  // General Knowledge
  {
    category: 'General Knowledge',
    difficulty: 'Easy',
    questionType: 'multiple-choice',
    questionText: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    correctAnswer: 'Mars',
    explanation: 'Mars is called the Red Planet because iron minerals in its soil oxidize, making it look reddish.'
  },
  {
    category: 'General Knowledge',
    difficulty: 'Easy',
    questionType: 'image',
    questionText: 'Which landmark is shown here? (Hint: Located in Agra, India)',
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=500&auto=format&fit=crop',
    options: ['Eiffel Tower', 'Taj Mahal', 'Colosseum', 'Great Wall of China'],
    correctAnswer: 'Taj Mahal',
    explanation: 'The Taj Mahal is an ivory-white marble mausoleum on the south bank of the Yamuna river in Agra.'
  }
];

const seedDB = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(connUri);
    console.log('DB connected.');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Question.deleteMany({});

    console.log('Inserting default users...');
    // Create Admin User
    const adminUser = new User({
      username: 'admin',
      email: 'admin@quizverse.com',
      password: 'adminpassword123', // will be hashed by pre-save middleware
      role: 'admin',
      avatar: 'avatar-4',
      xp: 500,
      coins: 1000
    });
    await adminUser.save();

    // Create Test Regular User
    const testUser = new User({
      username: 'playerone',
      email: 'player@quizverse.com',
      password: 'playerpassword123',
      role: 'user',
      avatar: 'avatar-2',
      xp: 150,
      coins: 200,
      achievements: ['🏆 First Win']
    });
    await testUser.save();

    console.log('Inserting categories...');
    await Category.insertMany(categories);

    console.log('Inserting questions...');
    await Question.insertMany(questions);

    console.log('Database Seeding Successful!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
