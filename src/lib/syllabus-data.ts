// Generated from the B.Tech CSE curriculum and syllabus PDF (2024);
// first-year courses from their separate syllabus sheets. Topics are [title, detail].
import type { Syllabus } from './syllabus';

export const SYLLABUS: Record<string, Syllabus> = {
 "MA1201": {
  "prerequisite": "",
  "topics": [
   [
    "Vector Functions of One Variable",
    "Continuity and differentiability."
   ],
   [
    "Functions of Several Variables",
    "Continuity, partial derivatives, directional derivatives, gradient, differentiability, chain rule; tangent planes and normals, maxima and minima, Lagrange multiplier method."
   ],
   [
    "Multiple Integrals",
    "Repeated and multiple integrals with applications to volume, surface area and moments of inertia, change of variables."
   ],
   [
    "Vector Calculus",
    "Vector fields, line and surface integrals; Green’s, Gauss and Stokes theorems and their applications."
   ],
   [
    "First-Order Differential Equations",
    "Exact differential equations, integrating factors, Bernoulli equations, existence and uniqueness theorem, applications."
   ],
   [
    "Higher-Order Linear Differential Equations",
    "Homogeneous and nonhomogeneous equations, method of variation of parameters, operator method."
   ],
   [
    "Series Solutions",
    "Series solutions of linear differential equations, Legendre equation and polynomials, Bessel equation and functions of first and second kinds."
   ],
   [
    "Systems of First-Order Equations",
    "Phase plane, critical points, stability."
   ]
  ],
  "texts": [
   "G. B. Thomas (Jr.) and R. L. Finney, Calculus and Analytic Geometry, 9th Ed., Pearson Education India, 1996.",
   "S. L. Ross, Differential Equations, 3rd Ed., Wiley India, 1984."
  ],
  "references": [
   "T. M. Apostol, Calculus Vol. 2, 2nd Ed., Wiley India, 2003.",
   "W. E. Boyce and R. C. DiPrima, Elementary Differential Equations and Boundary Value Problems, 9th Ed., Wiley India, 2009.",
   "E. A. Coddington, An Introduction to Ordinary Differential Equations, Prentice Hall India, 1995.",
   "E. L. Ince, Ordinary Differential Equations, Dover Publications, 1958."
  ]
 },
 "CS1201": {
  "prerequisite": "",
  "topics": [
   [
    "Fundamentals of Computing and Introduction to C",
    "Fundamentals of computing, number systems and data representation, algorithms and flowcharts; data concepts in C, constants, variables, expressions, operators and operator precedence; data types: size and values, unsigned and signed; declarations, input-output statements, program structure, conditional statements, if-else, switch."
   ],
   [
    "Control Flow Statements and Arrays",
    "Repetitive statements: while, do-while and for constructs; arrays: one-dimensional, multidimensional arrays and matrices, strings."
   ],
   [
    "Pointers and Functions",
    "Pointer variables, declaring and dereferencing, pointer arithmetic, accessing arrays through pointers; function prototype, definition and call, passing arguments by value and by reference, scope of variable names, recursive calls, analysing recursion."
   ],
   [
    "Searching, Sorting and Structures",
    "Sorting numbers and strings; linear search, binary search; structures in C: declaration, operations on structures, passing structures as function arguments."
   ],
   [
    "File Handling and Command Line Arguments",
    "File input-output in C, opening, closing and reading from files; programming for command line arguments."
   ]
  ],
  "texts": [],
  "references": []
 },
 "EE1201": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction",
    "Active, passive, linear, non-linear, unilateral, bilateral, symmetrical and unsymmetrical networks with examples; circuit elements and their uses; current and voltage sources, dependent and independent sources; Ohm’s Law, effect of temperature on resistance, KCL and KVL."
   ],
   [
    "Network Theorems",
    "Simplification of electrical circuits, star delta conversion, nodal and mesh analysis; Thevenin, Norton, superposition, maximum power transfer and reciprocity theorems (all with independent sources only)."
   ],
   [
    "A.C. Fundamentals and R, L, C Circuits",
    "AC voltage and current equations, waveform, time period, frequency, amplitude, emf equations, phase and phase difference, average and RMS values, form and peak factors; series and parallel RL, RC and RLC circuits and phasors; impedance and admittance triangles; active, reactive and apparent power, power triangle."
   ],
   [
    "Electromechanical Energy Conversion",
    "Electricity and magnetism, production of emfs (AC and DC), Faraday’s law of electromagnetic induction, direction of induced emf, Lenz law, dynamically and statically induced emfs, self and mutual inductances."
   ],
   [
    "DC Machines",
    "Principle of operation, classification, EMF and torque equations, characteristics of generators and motors, speed control methods and starting techniques."
   ],
   [
    "Single Phase Transformers",
    "Principle of operation, EMF equation, phasor diagram, equivalent circuit and its parameters, regulation and efficiency."
   ],
   [
    "Three Phase Induction Motor",
    "Rotating magnetic field, principle of operation, torque-speed characteristics, starting methods and applications."
   ]
  ],
  "texts": [
   "Mittle V and Arvind Mittle, Basic Electrical Engineering.",
   "V. Del Toro, Electrical Engineering Fundamentals.",
   "D.P. Kothari and I.J. Nagrath, Basic Electrical Engineering, 2nd Edition, Tata McGraw-Hill, 2001."
  ],
  "references": []
 },
 "EC1201": {
  "prerequisite": "",
  "topics": [
   [
    "Semiconductor Diodes and Applications",
    "PN junction diode, equivalent circuit, Zener diode, Zener diode as a voltage regulator, half wave and bridge rectifiers, capacitor filter circuit, photo diode, LED, photo coupler, 78XX series and 7805 fixed IC voltage regulator."
   ],
   [
    "FET",
    "JFET construction and operation, drain characteristics and parameters, transfer characteristic, square law expression for ID, input resistance; MOSFET: depletion and enhancement types, construction, operation, characteristics and symbols, CMOS."
   ],
   [
    "Operational Amplifiers and Applications",
    "Op-Amp input modes; CMRR, input offset voltage and current, input bias current, input and output impedance, slew rate; inverting and non-inverting amplifiers, summer, voltage follower, integrator, differentiator, comparator."
   ],
   [
    "BJT Applications, Feedback Amplifiers and Oscillators",
    "BJT as amplifier and switch, switching an LED and a lamp through a relay; negative feedback principle, properties, types, voltage series feedback, gain stability; Barkhausen’s criteria, RC phase shift and Wien bridge oscillators, IC 555 timer and astable oscillator."
   ],
   [
    "Digital Electronics Fundamentals",
    "Analog and digital signals, binary and hexadecimal number systems and conversions, Boolean algebra, basic and universal gates, half and full adder, multiplexer, decoder, SR and JK flip-flops, shift register, 3-bit ripple counter."
   ],
   [
    "Basic Communication System",
    "Basic communication system, principle of operation of a mobile phone."
   ]
  ],
  "texts": [],
  "references": [
   "D.P. Kothari, I.J. Nagarath, Basic Electronics, 2nd edition, McGraw Hill, 2018.",
   "Thomas L. Floyd, Electronic Devices, Pearson Education, 9th edition, 2012.",
   "Boylestad and Nashelsky, Electronic Devices and Circuit Theory, Pearson Education, 9th edition, 2007.",
   "David A. Bell, Electronic Devices and Circuits, Oxford University Press, 5th edition, 2008.",
   "Muhammad H. Rashid, Electronic Devices and Circuits, Cengage Learning, 2014."
  ]
 },
 "CE1201": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to Environmental Sustainability",
    "Sustainability and its importance, Sustainable Development Goals (SDGs), role of engineers in sustainability."
   ],
   [
    "Principles of Sustainable Engineering",
    "Systems thinking in sustainability, life cycle thinking and assessment."
   ],
   [
    "Energy and Sustainability",
    "Energy consumption and its environmental impact, renewable vs. non-renewable energy sources, energy efficiency strategies."
   ],
   [
    "Water Resources Management",
    "Importance of water in sustainable engineering, water scarcity and its challenges, sustainable water management."
   ],
   [
    "Material Use and Sustainability",
    "Impact of material use on the environment, sustainable material selection, recycling and reuse."
   ],
   [
    "Pollution and Waste Management",
    "Types and sources of pollution, waste management strategies, reducing pollution and waste."
   ],
   [
    "Sustainable Design and Manufacturing",
    "Principles of sustainable design, eco-design and green manufacturing, case studies in product design."
   ],
   [
    "Environmental Impact Assessment",
    "Introduction to EIA, methods and tools, case studies in engineering projects."
   ],
   [
    "Sustainable Infrastructure and Urban Planning",
    "Sustainable infrastructure, urban planning for sustainability, urban development case studies."
   ],
   [
    "Climate Change and Engineering",
    "Climate change and its impact, role of engineering in mitigation, adaptation strategies."
   ],
   [
    "Sustainable Engineering Ethics and Policy",
    "Ethical considerations, role of policy and regulations, global and local policies, future and emerging trends, applications, challenges and opportunities."
   ]
  ],
  "texts": [],
  "references": []
 },
 "CS2301": {
  "prerequisite": "CS1201",
  "topics": [
   [
    "Performance of algorithms",
    "space and time complexity, asymptotics"
   ],
   [
    "Fundamental Data structures",
    "linked lists, arrays, matrices, stacks, queues, binary trees, tree traversals"
   ],
   [
    "Algorithms for sorting and searching",
    "linear search, binary search, insertion-sort, selection sort, bubble-sort, quicksort, mergesort, heapsort, shellsort"
   ],
   [
    "Priority Queues",
    "lists, heaps, binomial heaps, Fibonacci heaps"
   ],
   [
    "Graphs",
    "representations, depth first search, breadth first search"
   ],
   [
    "Hashing",
    "separate chaining, linear probing, quadratic probing"
   ],
   [
    "Search Trees",
    "binary search trees, red-black trees, AVL trees, splay trees, B-trees"
   ],
   [
    "Strings",
    "suffix arrays, tries"
   ],
   [
    "Randomized data structures",
    "skip lists"
   ]
  ],
  "texts": [
   "T H Cormen, C E Leiserson, R L Rivest and C Stein, Introduction to Algorithms, MIT Press, 2001.",
   "M A Weiss, Data Structures and Problem Solving Using Java, Addison-Wesley, 1997."
  ],
  "references": [
   "A M Tannenbaum, Y Langsam and M J Augenstein, Data Structures Using C++, Prentice Hall India, 1996.",
   "A H Aho, J E Hopcroft and J Ullman, Data Structures and Algorithms, Addison-Wesley, 1987.",
   "Robert Sedgewick, Algorithms in C++ Parts 1-4, Pearson Education, Third Edition, 1998.",
   "Robert Sedgewick, Algorithms in C++ Part 5, Pearson Education, Third Edition, 2002"
  ]
 },
 "CS2302": {
  "prerequisite": "",
  "topics": [
   [
    "Set theory",
    "sets, relations, functions, countability"
   ],
   [
    "Logic",
    "formulae, interpretations, methods of proof, soundness and completeness in propositional and predicate logic"
   ],
   [
    "Number theory",
    "division algorithm, Euclid's algorithm, fundamental theorem of arithmetic, Chinese remainder theorem, special numbers like Catalan, Fibonacci, harmonic and Stirling"
   ],
   [
    "Combinatorics",
    "permutations, combinations, partitions, recurrences, generating functions"
   ],
   [
    "Graph Theory",
    "paths, connectivity, subgraphs, isomorphism, trees, complete graphs, bipartite graphs, matchings, colourability, planarity, digraphs"
   ],
   [
    "Algebraic Structures",
    "semigroups, groups, subgroups, homomorphisms, rings, integral domains, fields, lattices and Boolean algebras"
   ]
  ],
  "texts": [
   "C L Liu, Elements of Discrete Mathematics, 2/e, Tata McGraw-Hill, 2000",
   "R C Penner, Discrete Mathematics: Proof Techniques and Mathematical Structures, World Scientific, 1999."
  ],
  "references": [
   "R L Graham, D E Knuth, and O Patashnik, Concrete Mathematics, 2/e, Addison-Wesley, 1994.",
   "K H Rosen, Discrete Mathematics & its Applications, 6/e, Tata McGraw-Hill, 2007.",
   "J L Hein, Discrete Structures, Logic, and Computability, 3/e, Jones and Bartlett, 2010.",
   "N Deo, Graph Theory, Prentice Hall of India, 1974.",
   "S Lipschutz and M L Lipson, Schaum's Outline of Theory and Problems of Discrete Mathematics, 2/e, Tata McGraw-Hill, 1999.",
   "J P Tremblay and R P Manohar, Discrete Mathematics with Applications to Computer Science, Tata McGraw-Hill, 1997."
  ]
 },
 "CS2303": {
  "prerequisite": "",
  "topics": [
   [
    "Boolean Algebra and switching functions",
    ""
   ],
   [
    "Minimization and realization using logic gates, ROMs, PLAs…",
    "Minimization and realization using logic gates, ROMs, PLAs, multiplexers"
   ],
   [
    "Circuits for code conversion",
    ""
   ],
   [
    "Flip-flops, registers, counters",
    ""
   ],
   [
    "Finite state model",
    "State tables and diagrams"
   ],
   [
    "State minimization",
    ""
   ],
   [
    "Excitation functions of memory elements",
    ""
   ],
   [
    "Synthesis of synchronous sequential circuits",
    ""
   ],
   [
    "Representation and synthesis using ASM charts",
    ""
   ],
   [
    "Incompletely specified machines",
    ""
   ],
   [
    "Specification and synthesis of asynchronous sequential machines",
    ""
   ],
   [
    "Current trends in digital design",
    "ASIC, FPGA, etc"
   ],
   [
    "Number representation",
    "fixed and floating point"
   ],
   [
    "Addition, subtraction, multiplication and division of numbers",
    ""
   ]
  ],
  "texts": [
   "M. Morris Mano and M. D. Ciletti, Digital Design, 4/e, Pearson Education, 2007.",
   "R. H. Katz and G. Boriello, Contemporary Logic Design, 2/e, Prentice Hall of India, 2009."
  ],
  "references": [
   "A. P. Malvino, D. P. Leach and G.Saha, Digital Principles and Applications, 7/e, McGraw Hill, 2010.",
   "Z. Kohavi and N. Jha, Switching and Finite Automata Theory, 3/e, Cambridge University Press, 2010.",
   "S. C. Lee, Digital Circuits and Logic Design, Prentice Hall of India, 2006.",
   "J. F. Wakerly, Digital Design Principles and Practices, 4/e, Prentice Hall of India, 2008."
  ]
 },
 "CS2304": {
  "prerequisite": "CS1201",
  "topics": [
   [
    "Introduction to algorithms - Variables, expressions, and statements",
    ""
   ],
   [
    "Conditional execution - Chained conditionals",
    ""
   ],
   [
    "Nested conditionals",
    ""
   ],
   [
    "Functions - Built-in functions",
    ""
   ],
   [
    "Parameters and arguments",
    ""
   ],
   [
    "Iterations and Ranges - Updating variables",
    ""
   ],
   [
    "The while statement",
    ""
   ],
   [
    "For Loops",
    ""
   ],
   [
    "Loop patterns",
    ""
   ],
   [
    "Collections in Python - Dictionaries",
    ""
   ],
   [
    "Lists",
    ""
   ],
   [
    "Tuples",
    ""
   ],
   [
    "Regular Expressions",
    ""
   ],
   [
    "File Operations",
    ""
   ],
   [
    "Module system in python",
    ""
   ],
   [
    "Object-oriented programming – Inheritance",
    ""
   ],
   [
    "Method overriding Data hiding",
    ""
   ],
   [
    "Basic Pandas and Numpy processing of data",
    ""
   ]
  ],
  "texts": [
   "Luciano Ramalho , Fluent Python, O'Reilly Media, 2nd Edition, 2022",
   "Charles R. Severance, Python for Everybody, Shroff Publishers, 2017, Link: http://do1.dr-chuck.com/pythonlearn/EN_us/pythonlearn.pdf"
  ],
  "references": [
   "Mark Lutz, Learning Python, O'Reilly Media, 2013",
   "Reema Thareja, PYTHON PROGRAMMING 2E, OXFORD, 2023",
   "Allen Downey, Jeffrey Elkner, Learning with Python, 2015",
   "R. Nageswara Rao, Core Python Programming. 2021"
  ]
 },
 "CS2401": {
  "prerequisite": "",
  "topics": [
   [
    "Alphabets, languages, grammars",
    ""
   ],
   [
    "Finite automata",
    "regular languages, regular expressions"
   ],
   [
    "Context -free languages",
    "pushdown automata, DCFLs"
   ],
   [
    "Context sensitive languages",
    "linear bounded automata"
   ],
   [
    "Turing machines",
    "recursively enumerable languages"
   ],
   [
    "Operations on formal languages and their properties",
    ""
   ],
   [
    "Chomsky hierarchy",
    ""
   ],
   [
    "Decision questions on languages",
    ""
   ]
  ],
  "texts": [
   "J. E. Hopcroft, R. Motwani and J. D. Ullman, Introduction to Automata Theory, Languages and Computation, 2/e, Pearson Education, 2000."
  ],
  "references": [
   "M. Sipser, Introduction to the Theory of Computation, Thomson, 2004.",
   "H. R. Lewis, C. H. Papadimitriou, Elements of the Theory of Computation, Pearson Education Asia, 2001.",
   "D. C. Kozen, Automata and Computability, Springer-Verlag, 1997."
  ]
 },
 "CS2402": {
  "prerequisite": "CS2301 and CS2302",
  "topics": [
   [
    "Models of Computation",
    "space and time complexity measures, lower and upper bounds"
   ],
   [
    "Design techniques",
    "the greedy method, divide-and-conquer, dynamic programming, backtracking, branch and bound"
   ],
   [
    "Lower bound for sorting",
    ""
   ],
   [
    "Selection",
    ""
   ],
   [
    "Graph Algorithms",
    "connectivity, strong connectivity, biconnectivity, topological sort, shortest paths, minimum spanning trees, network flow"
   ],
   [
    "The disjoint set union problem",
    ""
   ],
   [
    "String matching",
    ""
   ],
   [
    "NP-completeness",
    ""
   ],
   [
    "Introduction to approximate algorithms and Randomized algorithms",
    ""
   ]
  ],
  "texts": [
   "T H Cormen, C E Leiserson, R L Rivest and C Stein, Introduction to Algorithms, MIT Press, 2001.",
   "Jon Kleinberg and Eva Tardos, Algorithm Design, Addison Wesley, 2005."
  ],
  "references": [
   "A Aho, J E Hopcroft and J D Ullman, The Design and Analysis of Computer Algorithms, Addison-Wesley, 1974.",
   "S Sahni, Data Structures, Algorithms and Applications in C++, McGraw-Hill, 2001.",
   "M T Goodrich and R Tamassia, Algorithm Design: Foundations, Analysis and Internet Examples, John Wiley & Sons, 2001."
  ]
 },
 "CS2403": {
  "prerequisite": "CS2303",
  "topics": [
   [
    "Arithmetic and Logic Unit",
    ""
   ],
   [
    "Memory Organization",
    ""
   ],
   [
    "Instruction sets",
    ""
   ],
   [
    "RISC and CISC paradigms",
    ""
   ],
   [
    "Various addressing modes",
    ""
   ],
   [
    "Assembly language programming",
    ""
   ],
   [
    "Instruction interpretation",
    "micro-operations and their RTL specification"
   ],
   [
    "CPU design",
    "Hardwired and Microprogrammed"
   ],
   [
    "I/O transfer techniques",
    "Program controlled, Interrupt controlled and DMA"
   ],
   [
    "Introduction to computer buses, peripherals and current trends in…",
    "Introduction to computer buses, peripherals and current trends in architecture"
   ]
  ],
  "texts": [
   "William Stallings, Computer Organization and Architecture: Designing for Performance, 8/e, Pearson Education India. 2010.",
   "D. A. Patterson and J. L. Hennessy, Computer Organization and Design, 4/e, Morgan Kaufmann, 2008."
  ],
  "references": [
   "A. S. Tanenbaum, Structured Computer Organization, 5/e, Prentice Hall of India, 2009.",
   "V. C. Hamacher, Z. G. Vranesic and S. G. Zaky, Computer Organization, 5/e, McGraw Hill, 2002.",
   "J. L. Hennessy and D. A. Patterson, Computer Architecture: A Quantitative Approach, 4/e, Morgan Kaufmann, 2006.",
   "D. V. Hall, Microprocessors and Interfacing, 2/e, McGraw Hall, 2006."
  ]
 },
 "CS2404": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to Object-Oriented Programming",
    "History and evolution, Key concepts: classes, objects, inheritance, polymorphism"
   ],
   [
    "Classes and Object",
    "Defining classes, Creating objects, Constructors and destructors"
   ],
   [
    "Inheritance",
    "Types of inheritance, Implementing inheritance in C++ and Java, Overriding methods"
   ],
   [
    "Polymorphism",
    "Static vs dynamic polymorphism, Operator overloading, Method overloading and overriding"
   ],
   [
    "Encapsulation and Abstraction",
    "Data hiding, Access specifiers, Abstract classes and interfaces"
   ],
   [
    "Exception Handling",
    "Types of exceptions, Try-catch blocks, Custom exceptions"
   ],
   [
    "File Handling",
    "Reading and writing files, Serialization and deserialization"
   ],
   [
    "Templates and Generics",
    "Template functions and classes in C++, Generics in Java and Python"
   ],
   [
    "Standard Template Library (STL)",
    "Containers, Iterators, Algorithms"
   ],
   [
    "Design Patterns",
    "Introduction to design patterns, Common design patterns: Singleton, Factory, Observer"
   ],
   [
    "Advanced Topics",
    "Multithreading and concurrency, Network programming, GUI development"
   ],
   [
    "Project and Case Studies",
    "Building a small project using object-oriented concepts, Case studies of real-world applications"
   ]
  ],
  "texts": [
   "Object-Oriented Programming in C++ By Robert Lafore",
   "Object Oriented Programming with C++ by Balaguruswamy, TMH",
   "Dietel H.M, Dietel P.J, \"Java: How to Program\", Prentice-Hall, 7th Edition, 2006.",
   "Flanagan D, \"Java in a Nutshell\", O'Reilly Media, Inc., 5th Edition. 2005."
  ],
  "references": [
   "Object Oriented Programming By- Budd, Addison Wesley.",
   "Mastering C++ By K.R Venugopal , Rajkumar, TMH.",
   "An Introduction to Object Oriented Programming with C++ by Timthy Budd, Addition-Wesley",
   "C++ and Object-Oriented Programming By - Kip R. Irvine, Prentice Hall.",
   "P. Radha Krishna, “Object Oriented Programming through Java”, Universities Press, 2nd Edition, 2007",
   "Bruce Eckel, “Thinking in Java”, Pearson Education, 4th Edition,2006"
  ]
 },
 "CS3501": {
  "prerequisite": "",
  "topics": [
   [
    "Software and Software Engineering",
    ""
   ],
   [
    "The Software Process",
    "Process models"
   ],
   [
    "Modeling",
    "Requirements engineering, requirements modeling, UML, design concepts, etc"
   ],
   [
    "Quality Management",
    ""
   ],
   [
    "Product metrics",
    ""
   ],
   [
    "Process and project metrics",
    ""
   ],
   [
    "Software estimation techniques",
    ""
   ],
   [
    "Software testing strategies",
    ""
   ],
   [
    "Project scheduling",
    ""
   ],
   [
    "Risk management",
    ""
   ],
   [
    "Maintenance",
    ""
   ]
  ],
  "texts": [
   "Pressman, R.S., Software Engineering: A Practioner's Approach, McGraw Hill, seventh edition, 2010."
  ],
  "references": [
   "Sommerville, Ian, Software Engineering, Addison-Wesley, fifth edition, 2000.",
   "Jalote, P., An Integrated Approach to Software Engineering, Narosa Publishing House, second edition, 2003.",
   "Bennett S., McRobb S. & Farmer R., Object Oriented Systems Analysis and Design using UML, Tata McGraw-Hill, second edition, 2004."
  ]
 },
 "CS3502": {
  "prerequisite": "CS2402 and CS2403",
  "topics": [
   [
    "Process Management",
    "process, thread, scheduling"
   ],
   [
    "Concurrency",
    "mutual exclusion, synchronization, semaphores, deadlocks"
   ],
   [
    "Memory Management",
    "allocation, protection, hardware support, paging, segmentation"
   ],
   [
    "Virtual Memory",
    "demand paging, allocation, replacement, swapping, segmentation, TLBs"
   ],
   [
    "File Management",
    "naming, file operations and their implementation"
   ],
   [
    "File Systems",
    "allocation, free space management, directory management, mounting"
   ],
   [
    "I/O Management",
    "device drivers, disk scheduling"
   ]
  ],
  "texts": [
   "Silberschatz, A. and Galvin, P. B. Operating System Concepts. 8/e. Wiley, 2008."
  ],
  "references": [
   "Stalling, W. Operating Systems: Internals and Design Principles. 6/e. Pearson, 2008.",
   "Tanenbaum, A. S. Modern Operating System. 3/e. Pearson, 2007.",
   "Dhamdhere, D. M. Operating SystemsA Concept Based Approach, McGrawHill, 2008."
  ]
 },
 "CS3503": {
  "prerequisite": "CS2401",
  "topics": [
   [
    "Overview of different phases of a compiler",
    "front-end"
   ],
   [
    "Back-end",
    ""
   ],
   [
    "Lexical analysis",
    "specification of tokens, recognition of tokens, input buffering, automatic tools"
   ],
   [
    "Syntax analysis",
    "context free grammars, top down and bottom up parsing techniques, construction of efficient parsers, syntax-directed translation, automatic tools"
   ],
   [
    "Semantic analysis",
    "declaration processing, type checking, symbol tables, error recovery"
   ],
   [
    "Intermediate code generation",
    "run-time environments, translation of language constructs"
   ],
   [
    "Code generation",
    "flow-graphs, register allocation, code-generation algorithms"
   ],
   [
    "Introduction to code optimization techniques",
    ""
   ]
  ],
  "texts": [
   "Alfred V. Aho, Monica S. Lam, Ravi Sethi, Jeffrey D. Ullman, Compilers: Principles, Techniques, and Tools, 2nd Edition, Prentice Hall, 2009."
  ],
  "references": [
   "V. Raghavan, Principles of Compiler Design, McGrawHill, 2010.",
   "C.N. Fischer, R.J. Le Blanc, Crafting a Compiler with C, Pearson Education, 2009.",
   "K. D. Cooper, L. Torczon, Engineering a Compiler, Morgan Kaufmann Publishers, 2004."
  ]
 },
 "CS3504": {
  "prerequisite": "",
  "topics": [
   [
    "Basics of Digital communications",
    "Signals, noise, Nyquist rate, Shannon capacity"
   ],
   [
    "Analog transmission",
    "modulation techniques, fundamentals of modems, FDM"
   ],
   [
    "Digital transmission",
    "PCM, ADPCM, line coding, error handling techniques, TDM, xDSL, spread spectrum"
   ],
   [
    "Transmission media",
    "Guided (twisted pair, coaxial, fiber optic) and unguided media"
   ],
   [
    "Balanced and unbalanced signalling, interfacing",
    ""
   ],
   [
    "Principles of switching",
    ""
   ],
   [
    "Local area networks",
    "Ethernet, Fast Ethernet, introduction to Gigabit Ethernet and WLANs"
   ],
   [
    "Hubs, bridges and switches",
    ""
   ]
  ],
  "texts": [
   "W. Stallings, Data and Computer Communications, 8th Ed, Pearson India, 2007.",
   "B. Forouzan, Data Communications and Networking, 4th Ed, Tata Mcgraw Hill, 2006."
  ],
  "references": [
   "A. S. Tanenbaum, Computer Networks, 4th Ed, Pearson India, 2003.",
   "J. Quinn, Digital Data Communications, 1st Ed, Prentice Hall Career and Technology, 1995.",
   "P. C. Gupta, Data Communications and Computer Networks, 2nd Ed, Prentice Hall of India, 2009.",
   "F. Halsall, Data Communications, Computer Networks and Open Systems, 4th Ed, Addison Wesley, 1996"
  ]
 },
 "CS3571": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction - Elements of digital image processing systems…",
    "Introduction - Elements of digital image processing systems, Elements of visual perception, brightness, contrast, hue, saturation, mach band effect, Color image fundamentals - RGB, HSI models, Image sampling, Quantization, dither, Two-dimensional mathematical preliminaries, 2D transforms - DFT, DCT, KLT, SVD. Image Enhancement – Histogram equalization and specification techniques, Noise distributions, Spatial averaging, Directional Smoothing, Median, Geometric mean, Harmonic mean, Contraharmonic mean filters, Homomorphic filtering, Color image enhancement"
   ],
   [
    "Image restoration - Degradation model, Unconstrained restoration…",
    "Image restoration - Degradation model, Unconstrained restoration - Lagrange multiplier and Constrained restoration, Inverse filtering-removal of blur caused by uniform linear motion, Wiener filtering, Geometric transformations-spatial transformations"
   ],
   [
    "Image segmentation - Edge detection, Edge linking via Hough…",
    "Image segmentation - Edge detection, Edge linking via Hough transform – Thresholding - Region based segmentation – Region growing – Region splitting and Merging – Segmentation by morphological watersheds – basic concepts –Dam construction – Watershed segmentation algorithm"
   ],
   [
    "Compression - Need for data compression, Huffman, Run Length…",
    "Compression - Need for data compression, Huffman, Run Length Encoding, Shift codes, Arithmetic coding, Vector Quantization, Transform coding, JPEG standard, MPEG. Image"
   ],
   [
    "Morphology - Preliminaries, dilation, erosion, open and closing…",
    "Morphology - Preliminaries, dilation, erosion, open and closing, hit or miss transformation, basic morphologic algorithms"
   ]
  ],
  "texts": [
   "Digital Image Processing, Rafael C.Gonzalez, Richard E.Woods, Second Edition, Pearson Education/PHI, 2000. 2. . W.K.Pratt, Digital Image Processing ,3/e Edn., John Wiley & sons, Inc. 2006.",
   "K. R. Castleman, Digital Image Processing, Pearson, 2006.",
   "Anil K. Jain, Fundamental of image processing, Pearson, 2002."
  ],
  "references": [
   "Image Processing, Analysis, and Machine Vision, Milan Sonka, Vaclav Hlavac and Roger Boyle, Second Edition, Thomson Learning, 2008.",
   "Introduction to Digital Image Processing with Matlab, Alasdair McAndrew, Thomson Course Technology,2001.",
   "Computer Vision and Image Processing, Adrian Low, Second Edition, B.S. Publications, 2005.",
   "Digital Image Processing using Matlab, Rafael C.Gonzalez, Richard E.Woods, Steven L. Eddins, Pearson Education, 2007."
  ]
 },
 "CS3572": {
  "prerequisite": "",
  "topics": [
   [
    "Algorithmic design paradigms (divide and conquer, incremental…",
    "Algorithmic design paradigms (divide and conquer, incremental, sweep line, and prune and search) and basic data structures (segment and interval trees). Geometric searching: point locations (slab and chain methods) and range searching (kD and range trees)"
   ],
   [
    "Convex hull",
    "Graham's scan, gift wrapping, quick hull, divide-and-conquer"
   ],
   [
    "Voronoi diagram and Delaunay triangulation",
    "properties and construction algorithms (sweep line and divide-and-conquer algorithms). Visibility and Art gallery problems, motion planning and shortest paths. Arrangements and duality"
   ],
   [
    "Line segments intersection problem",
    ""
   ],
   [
    "Closest pair computation",
    ""
   ]
  ],
  "texts": [
   "F. P. Preparata and M. I. Shamos, Computational Geometry: An Introduction, Springer-Verlag, 1985."
  ],
  "references": [
   "J. O'Rourke, Computational Geometry in C, 2nd Ed, Cambridge University Press, 1998.",
   "M. Laszlo, Computational Geometry and Computer Graphics in C++, Prentice-Hall, 1996.",
   "M. De Berg, M. van Kreveld, M. Overmars, O. Schwarzkopf, Computational Geometry: Algorithms and Applications, Springer -Verlag, 1997."
  ]
 },
 "CS3573": {
  "prerequisite": "",
  "topics": [
   [
    "Cellular components interact with each other to carry out their…",
    "Cellular components interact with each other to carry out their specific functions. One way to understand cellular processes at system level is to model them as networks of interactions. The Objective of the course is to understand underlying computational challenges posed by s uch models. Algebraic graph theory, machine learning and statistics have been widely used for inference and analysis of such networks. This course aims to discuss state-of-the-art algorithms, demonstrate their use in understanding molecular mechanism at systems levels along with limitations. The course would not require any biological background and all relevant biological concepts would be introduced in the course. Introduction: Molecular Cell Biology, Systems Biology, Networks"
   ],
   [
    "Biological Networks",
    "Transcriptional Regulatory Networks, Protein-protein interaction networks, Metabolic Networks, Genetic Networks, Disease Networks"
   ],
   [
    "Networks Measures",
    ""
   ],
   [
    "Inference of Networks",
    "Graphical Models, Kernel based method, Regression based method, Information Theory based models"
   ],
   [
    "Network Analysis",
    "Generic organizing principles of biological networks"
   ],
   [
    "Network integration",
    ""
   ],
   [
    "Application of networks in disease diagnosis and drug target…",
    "Application of networks in disease diagnosis and drug target prediction. Application of model verification and formal methods"
   ]
  ],
  "texts": [
   "Edda Klipp, Wolfram Liebermeister, Christoph Wierling, Axel Kowald, Hans Lehrach, and Ralf Herwig. Systems Biology: A Textbook, Wiley-Blackwell, 2009."
  ],
  "references": [
   "Uri Alon. An Introduction to Systems Biology - Design Principles of Biological Circuits, CRC Press, 2007.",
   "Mark E. J. Newman. Networks: An Introduction, Mark Newman, Oxford University Press, 2010.",
   "Bruce Alberts, Alexander Johnson, Julian Lewis, Martin Raff, Keith Roberts, Peter Walter. Molecular Biology of the Cell, Garland Science (Taylor & Francis Group), 2007."
  ]
 },
 "CS3574": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to Multimedia",
    ""
   ],
   [
    "DSP Preliminaries",
    "Fundamentals of Signal and Systems"
   ],
   [
    "Transformations",
    ""
   ],
   [
    "Image Representations and Transformations",
    ""
   ],
   [
    "Elements of Image Compression and Coding",
    "Lossy and Lossless Image Compressions"
   ],
   [
    "Fixed-length and Variable-length Coding",
    ""
   ],
   [
    "Discrete Cosine Transforms and Coding",
    ""
   ],
   [
    "Wavelet Transform and Coding",
    ""
   ],
   [
    "Multimedia Standards",
    "Still Image Compression Standards: JPEG and JPEG 2000"
   ],
   [
    "Elements of Video Compression System",
    "DPCM"
   ],
   [
    "Motion Estimation",
    ""
   ],
   [
    "Video Compression Standards",
    "Overview"
   ],
   [
    "H.261",
    ""
   ],
   [
    "H.263",
    ""
   ],
   [
    "H.264",
    ""
   ],
   [
    "MPEG-1",
    "Specification, continuity and synchronization"
   ],
   [
    "MPEG-2",
    "Overview, scalability"
   ],
   [
    "Audio Compression",
    "Overview"
   ],
   [
    "MPEG Audio Coder",
    ""
   ]
  ],
  "texts": [
   "K. R. Rao, Zoran S. Bojkovic, Dragorad A. Milovanovic, Multimedia Communication Systems: Techniques, Standards, and Networks, Prentice Hall PTR, 2000.",
   "Yun Q Shi,, Huifang Sun, Image and Video Compression for Multimedia Engineering: Fundamentals, Algorithms, and Standards, second edition, CRC Press, 2008."
  ],
  "references": [
   "John G. Proakis and Dimitris K Manolakis, Digital Signal Processing (4th Edition), Prentice Hall, 2006.",
   "Iain Richardson, Iain E. G. Richardson, \" H.264 and MPEG-4 Video Compression: Video Coding for Next Generation Multimedia,\"John Willey 2004.",
   "A. K. Jain, \"Fundamentals of Digital Image Processing\", Prentice-Hall, 1989.",
   "Oge Marques, Practical Image and Video Processing Using MATLAB, Wiley-IEEE Pres, 2009.",
   "Andreas Spanias, Ted Painter, Venkatraman Atti, Audio Signal Processing and Coding, John Wiely, 2007.",
   "W. Pennebaker, J. Mitchell, \"JPEG Still Image Data Compression Standard\", Van Nostrand Reinhold, New York, 1993. Visit Amazon's Dzung Tien Hoang Pagesearch results. Learn about Author Central Jeffrey Scott Vitter, Jeffrey S Vitter, Dzung Tien Hoang Efficient Algorithms for MPEG Video Compression, John Wiley & Sons, 2002."
  ]
 },
 "CS3575": {
  "prerequisite": "",
  "topics": [
   [
    "Propositional Logic",
    "Syntax, Proof System, Semantics, Soundness and completeness, Compactness, Normal Forms, Resolution, Horn Clauses, propositional satisfiability solvers, Complexity"
   ],
   [
    "First Order Logic",
    "Syntax, Proof System, Semantics, Soundness and Completeness, Compactness, Herbrand Models, Unification and Resolution, Logic Programming and SLD Resolution, Decidability and Undecidability, Expressiveness, Ehrenfeucht-Fraisse Games, Applications"
   ],
   [
    "Modal Logic",
    "Possibility and Necessity, Knowledge or Belief, Frames and Forcing, Modal Tableaux, Soundness and Completeness, Modal Axioms and Special Accessibility Relations, Logics of knowledge"
   ],
   [
    "Applications",
    ""
   ]
  ],
  "texts": [
   "A. Nerode and R. A. Shore, Logic for Applications, Springer-Verlag, 1997, 2nd edition."
  ],
  "references": [
   "M. Huth and M. Ryan, Logic in Computer Science: Modelling and Reasoning about Systems, 2nd Ed, Cambridge University Press, 2004.",
   "M. Fitting, First-order Logic and automated theorem proving, Springer-Verlag, 1990.",
   "J. H. Gallier, Logic for Computer Science: Foundations of Automatic Theorem Proving (Harper & Row Computer Science and Technology Series), John Wiley & Sons, 1986."
  ]
 },
 "CS3601": {
  "prerequisite": "",
  "topics": [
   [
    "Data models with emphasis on the relational model",
    ""
   ],
   [
    "Database design with E-R model",
    ""
   ],
   [
    "Relational algebra and calculus",
    ""
   ],
   [
    "Query Languages (specifically SQL)",
    ""
   ],
   [
    "RDBMS design",
    ""
   ],
   [
    "File & system structure",
    "indexed sequential, hashed, dynamic hashed, B-trees"
   ],
   [
    "Query processing",
    ""
   ],
   [
    "Concurrency control",
    ""
   ],
   [
    "Error recovery",
    ""
   ],
   [
    "Security",
    ""
   ],
   [
    "Case studies like ORACLE, Mysql, etc",
    ""
   ],
   [
    "Introduction to Open Database Connectivity, Client-Server…",
    "Introduction to Open Database Connectivity, Client-Server environment etc"
   ]
  ],
  "texts": [
   "A. Silberschatz, H. F. Korth and S. Sudarshan, Database System Concepts, 5/e, McGraw Hill, 2006",
   "R. Ramakrishnan and J. Gehrke, Database Management Systems, 3/e, McGraw Hill, 2003"
  ],
  "references": [
   "Elmasri R, Navathe S B, Fundamentals of Database Systems, Benjamin Cummings Publishing Company, 1994.",
   "ONeil P., Database : Principles, Programming, Performance, Morgan Kaufmann, 1994.",
   "Theorey T J, Database Modeling & Design, 2/e, Morgan Kaufmann Publishers, 1994.",
   "Melton J, Simon A R, SQL: A Complete Guide, Morgan Kaufmann Publishers, 1993.",
   "H. GarciaMolina, J. D. Ullman and J. Widom, Database Systems The Complete Book,1/e, Pearson Education, 2CS4727"
  ]
 },
 "CS3602": {
  "prerequisite": "CS2402",
  "topics": [
   [
    "Evolution of computer networks",
    ""
   ],
   [
    "Data link layer",
    "Framing, HDLC, PPP, flow control, sliding window protocols, performance , medium access control, Token Ring, Virtual circuit switching: Frame relay, Network Layer: Internet addressing, class of address, IP, ARP, ICMP, CIDR, routing algorithms (RIP, OSPF, BGP)"
   ],
   [
    "Transport Layer",
    "UDP, TCP, flow control, congestion control"
   ],
   [
    "Application Layer",
    "DNS, Web, email, authentication, encryption"
   ]
  ],
  "texts": [
   "L. L. Peterson and B. S. Davie, Computer Networks: A Systems Approach, 4th Ed, Elsevier India, 2007.",
   "A. S. Tanenbaum, Computer Networks, 4th Ed, Pearson India, 2003."
  ],
  "references": [
   "J. F. Kurose and K. W. Ross, Computer Networking: A Top down Approach, 3rd Ed, Pearson India, 2005.",
   "D. E. Comer, Internetworking with TCP/IP Vol. 1, 5th Ed, Prentice Hall of India, 2006.",
   "S. Keshav, An Engineering Approach to Computer Networking, 1st Ed, Pearson India, 1999.",
   "B. Forouzan, Data Communications and Networking, 4th Ed, Tata McGraw Hill, 2006."
  ]
 },
 "CS3603": {
  "prerequisite": "CS2301",
  "topics": [
   [
    "Introduction to intelligent agents",
    ""
   ],
   [
    "Problem Solving",
    "Searching, Intelligent search methods, Game Playing"
   ],
   [
    "Knowledge and Reasoning",
    "Building a Knowledge Base"
   ],
   [
    "Inference in First Order Logic, Logical reasoning systems",
    ""
   ],
   [
    "Planning",
    ""
   ],
   [
    "Uncertain Knowledge and Reasoning, Probabilistic Reasoning Systems",
    ""
   ],
   [
    "Learning from Observations",
    "Inductive Learning, Learning Decision Trees, Computational Learning Theory, Explanation Based Learning"
   ],
   [
    "Genetic algorithms, Artificial Neural Networks and Fuzzy Approaches",
    ""
   ],
   [
    "Introduction to Natural Language Processing",
    ""
   ],
   [
    "The course will include programming projects involving programming…",
    "The course will include programming projects involving programming in Lisp, Prolog and C++"
   ]
  ],
  "texts": [
   "S. Russell and P. Norvig, Artificial Intelligence: A Modern Approach, 2nd Ed, Prentice Hall, 2003."
  ],
  "references": [
   "E. Rich and K. Knight, Artificial Intelligence, McGraw Hill, 1991.",
   "P. H. Winston and B. K. P. Horn, Lisp, 3rd Ed, Addison-Wesley, 1989.",
   "P. Norvig, Paradigms of Artificial Intelligence Programming: Case studies in Common Lisp, Morgan Kauffman, 1991."
  ]
 },
 "CS3671": {
  "prerequisite": "",
  "topics": [
   [
    "HCI foundation",
    "history, human abilities, state of the art in computing technology, interaction styles and paradigms"
   ],
   [
    "Design process",
    "interaction design basics, HCI in software process, design rules and guidelines, implementation support (UI software), universal design"
   ],
   [
    "Interaction styles",
    "direct manipulation, WIMP, web interface, natural language interaction"
   ],
   [
    "Evaluation techniques",
    ""
   ],
   [
    "Models in HCI",
    "formal models, linguistic models, cognitive models (KLM/GOMS), cognitive architectures, hybrid models"
   ],
   [
    "Task analysis",
    ""
   ],
   [
    "Dialogue design",
    ""
   ],
   [
    "Advanced topics (overview) pervasive computing, CSCW, virtual…",
    "Advanced topics (overview) pervasive computing, CSCW, virtual reality, tangible user interface, multimedia"
   ]
  ],
  "texts": [
   "A. Dix, J. Finlay, G. D. Abowd and R. Beale, Human Computer Interaction, 3rd edition, Pearson Education, 2005."
  ],
  "references": [
   "J. Preece, Y. Rogers, H. Sharp, D. Baniyon, S. Holland and T. Carey, Human Computer Interaction, Addison-Wesley, 1994.",
   "C. Stephanidis (ed.), User Interface for All: Concepts, Methods and Tools. Lawrence Erlbaum Associates, 2001.",
   "J. M. Caroll (ed.), HCI Models, Theories and Frameworks: Towards a Multidisciplinary Science (Interactive Technologies), Morgan Kauffman, 2003.",
   "W. O Galitz, The Essential Guide to User Interface Design, John Wiley & Sons, Inc, 2002 (Indian Edition).",
   "B. Shneiderman, Designing the User Interface, Addison Wesley, 2000 (Indian Reprint)."
  ]
 },
 "CS3672": {
  "prerequisite": "",
  "topics": [
   [
    "Games and equilibria, two player Zero-Sum Games, proof of Nash…",
    "Games and equilibria, two player Zero-Sum Games, proof of Nash Equilibria, complexity of finding Nash equilibria,information, strategies, dynamic and repeated games, bargaining, auctions, market equilibria, algorithmic mechanism design, inefficiency of equilibria, routing games, load balancing games"
   ]
  ],
  "texts": [
   "N. Nisan, T. Roughgarden, V. Vazirani and E. Tardos, Algorithmic Game Theory, Cambridge University Press, 2007.",
   "E. Rasmusen, Games and Information: An Introduction to Game Theory, 4th Edn., Wiley-Blackwell, 2006.",
   "M. J. Osborne and A. Rubinstein, A Course in Game Theory, The MIT press, 1994."
  ],
  "references": [
   "V. Krishna, Auction theory, Elsevier, 2002.",
   "K. R. Apt and E. Graedel, Lectures in Game Theory for Computer Scientists, Cambridge University Press, 2011.",
   "J. von Neumann and O. Morgenstern, Theory of Games and Economic Behavior, Princeton Univ. Press, 1944."
  ]
 },
 "CS3673": {
  "prerequisite": "",
  "topics": [
   [
    "Graphs and subgraphs, isomorphism, walks, path and circuit…",
    "Graphs and subgraphs, isomorphism, walks, path and circuit, traveling salesman problem, trees, spanning trees, cut sets, connectivity and separability, network flows"
   ],
   [
    "Combinatorial and geometric graphs, planar graphs, geometric dual…",
    "Combinatorial and geometric graphs, planar graphs, geometric dual, thickness and crossings, vectors and vector spaces, circuit and cut set subspaces, orthogonal vectors and spaces, matrix representation of graphs"
   ],
   [
    "Chromatic number, chromatic partitioning, matching and coverings…",
    "Chromatic number, chromatic partitioning, matching and coverings, vertex cover and set cover, Bipartite graphs, digraphs, enumeration of graphs"
   ],
   [
    "Basic graph algorithms",
    "connectedness, components, spanning tree, shortest path, performance of graph-theoretic algorithms, planarity testing, isomorphism testing"
   ],
   [
    "Graph theory applications",
    "contact networks, switching networks, computer networks and routing, game theory, operation research, flow problems"
   ]
  ],
  "texts": [
   "1.Introduction to Graph Theory, Douglas West, 2nd Edition, Pearson, 2015.",
   "Graph theory with applications to engineering and computer science, N. Deo, PHI, India, 1979."
  ],
  "references": [
   "J. M. Aldous. Graphs and Applications. Springer, LPE, 2007. 2.J. A. Bondy and U. S. R. Murty. Graph Theory with Applications.North-Holland, 1976."
  ]
 },
 "CS3674": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to Pattern Recognition",
    "Learning paradigms, Supervised and unsupervised learning"
   ],
   [
    "Bayesian decision theory",
    "Minimum error rate classifier"
   ],
   [
    "Parameter estimation",
    "Maximum likelihood and Bayesian Estimation"
   ],
   [
    "Hidden Markov models",
    ""
   ],
   [
    "Nonparametric techniques",
    "Nearest neighbor rules, Parzen windows"
   ],
   [
    "Decision trees",
    "Axis-parallel, Oblique, Impurity measures"
   ],
   [
    "Feature selection",
    "Forward, backward search"
   ],
   [
    "Component analysis and discriminant functions",
    "Principal component analysis, Fisher linear discriminant, Perceptron, Support vector machines"
   ],
   [
    "Generalization ability of learning methods",
    "Bias and variance, Regularization"
   ],
   [
    "Bootstrapping, Boosting, Bagging",
    ""
   ],
   [
    "Unsupervised learning and clustering",
    "k-Means methods"
   ]
  ],
  "texts": [
   "R. O. Duda, P. E. Hart and D. G. Stork, Pattern classification, John Wiley & Sons, 2002."
  ],
  "references": [
   "C. M. Bishop, Neural Networks for Pattern Recognition, Oxford University Press, 1995.",
   "V. N. Vapnik, The Nature of Statistical Learning Theory, Springer, 2000.",
   "N. Cristianini and J. Shawe-Taylor, An Introduction to Support Vector Machines, Cambridge University Press, 2000.",
   "Selected Research Papers."
  ]
 },
 "CS3675": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction",
    "Data representation, similarity, statistical learning theory, hyper-plane classifiers, support vector classification, support vector regression, kernel principal component analysis"
   ],
   [
    "Kernels",
    "Product features, representation of similarities in linear spaces, examples and properties of kernels"
   ],
   [
    "Risk and loss functions",
    "Loss functions, test error, expected risk, statistical perspective, robust estimators"
   ],
   [
    "Regularization",
    "Regularized risk functional, representer theorem, regularization operators, translation invariant kernels, dot product kernels"
   ],
   [
    "Optimization",
    "Convex optimization, unconstrained problems, constrained problems"
   ],
   [
    "Support vector machines",
    "Separating hyper-planes, role of margin, optimal margin hyper-planes, nonlinear support vector classifiers, soft margin hyper-planes, multi-class hyper-planes"
   ],
   [
    "Single class problems",
    "introduction, algorithms, optimization, theory"
   ],
   [
    "Regression estimation",
    "Linear regression with insensitive loss function, dual problems, $\\nu$-SV regression"
   ],
   [
    "Implementation",
    "Tricks of the trade, sparse greedy matrix approximation, subset selection methods, sequential minimal optimization, iterative methods"
   ],
   [
    "Designing kernels",
    "Tricks for constructing kernels, string kernels, natural kernels"
   ]
  ],
  "texts": [
   "Bernhard Schlkopf and Alexander J. Smola. Learning with Kernels - support vector machines, regularization, optimization and beyond, The MIT Press, Cambridge, Massachusetts, London, England, 2002."
  ],
  "references": [
   "John Shawe-Taylor and Nello Cristianini, Kernel Methods for Pattern Analysis, Cambridge University Press, 2004.",
   "Nello Cristianini and John Shawe-Taylor , Introduction to Support Vector Machines, Cambridge University Press, 2000."
  ]
 },
 "CS3676": {
  "prerequisite": "",
  "topics": [
   [
    "Pipeline processor principles and design, Instruction set architecture",
    ""
   ],
   [
    "Memory addressing",
    ""
   ],
   [
    "Instruction composition",
    ""
   ],
   [
    "Instruction-level parallelism",
    ""
   ],
   [
    "Hazards",
    "dynamic scheduling, branch prediction"
   ],
   [
    "Memory hierarchy",
    ""
   ],
   [
    "Processor case studies",
    ""
   ],
   [
    "Multiprocessor introduction",
    "Shared-memory architectures and their synchronisation and consistency issues, Advanced multi-core topics"
   ],
   [
    "Transactional Memory",
    ""
   ],
   [
    "Interconnection networks",
    ""
   ]
  ],
  "texts": [
   "J. L. Hennessy and D. A. Patterson, Computer Architecture: A Quantitative Approach, Morgan Kaufmann, fourth edition, 2006.",
   "David Culler, J.P. Singh and Anoop Gupta, Parallel Computer Architecture: A Hardware/Software Approach, Morgan Kaufmann, first edition, 1998."
  ],
  "references": [
   "Kai Hwang, Advanced Computer Architecture: Parallelism, Scalability, Programmability, McGraw-Hill, first edition, 1992."
  ]
 },
 "CS3677": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to formal methods and hardware verification",
    ""
   ],
   [
    "Review of logics",
    "Propositional Calculus and Predicate Calculus"
   ],
   [
    "Axioms and rules of Floyd-Hoare Logic",
    ""
   ],
   [
    "Application of Floyd-Hoare logic to verify hardware circuits",
    ""
   ],
   [
    "Describing hardware directly in higher order logic",
    ""
   ],
   [
    "Combinational and sequential behaviour of circuits",
    ""
   ],
   [
    "Specification of hardware systems",
    ""
   ],
   [
    "Introduction to Binary Decision Diagram (BDD) and modelling…",
    "Introduction to Binary Decision Diagram (BDD) and modelling hardware with BDDs. Algorithms for BDD operations"
   ],
   [
    "Concept of OBDDs and ROBDDs and operation on ROBDDs. Introduction…",
    "Concept of OBDDs and ROBDDs and operation on ROBDDs. Introduction to Temporal Logic"
   ],
   [
    "Linear and Branching time temporal logic",
    ""
   ],
   [
    "Expressing properties in CTL and CTL*. CTL model checking algorithm",
    ""
   ],
   [
    "State space explosion problem",
    "Symbolic data structure and symbolic model checking algorithms"
   ],
   [
    "Concept of on-the-fly model checking and automata-theoretic model…",
    "Concept of on-the-fly model checking and automata-theoretic model checking"
   ],
   [
    "Study of verification tools",
    "SMV and PVS"
   ]
  ],
  "texts": [
   "M. Huth and M. Ryan, Logic in Computer Science: Modelling and Reasoning about Systems, 2nd Ed, Cambridge University Press, 2004"
  ],
  "references": [
   "T. F. Melham, Higher Order Logic and Hardware Verification, Cambridge University Press, 1993.",
   "E. M. Clarke, O. Grumberg and D. Peled, Model Checking, MIT Press, 1999.",
   "K. L. McMillan, Symbolic Model Checking, Kluwer Academic Publisher, 1993.",
   "Z. Manna and A. Pnueli, The Temporal Logic of Reactive and Concurrent System Specification, Springer-Verlag, 1992."
  ]
 },
 "CS3678": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to distributed computing models",
    ""
   ],
   [
    "Issues in distribution of data and control",
    "Clock synchronization, agreement, deadlock detection, termination detection etc"
   ],
   [
    "Distributed file servers",
    "Concurrency control and recovery, resiliency etc"
   ],
   [
    "Distributed programming environments",
    "Communication primitives, selected case studies. (Note: Some topics may be added/deleted to suit specific offerings of the course)"
   ]
  ],
  "texts": [
   "G. F. Coulouris, J. Dollimore and T. Kindberg, Distributed Systems: Concepts and Design, 4th Ed, Addison-Wesley, 2005."
  ],
  "references": [
   "S. Mullender (Ed), Distributed Systems, 2nd Ed, Addison-Wesley, 1994.",
   "M. Singhal and N. Shivratri, Advanced Concepts in Operating Systems, McGraw Hill, 1994.",
   "Selected research papers."
  ]
 },
 "CS3679": {
  "prerequisite": "",
  "topics": [
   [
    "Modular Arithmetic",
    "Solving Modular Linear Equations, the Chinese Remainder Theorem"
   ],
   [
    "Modular Exponentiation, and Discrete Logarithm Problem GCD Computation",
    "Euclid's Algorithm"
   ],
   [
    "Extended Euclid's Algorithm Key Exchange",
    "Diffie Hellman"
   ],
   [
    "ElGamal",
    ""
   ],
   [
    "Massey-Omura",
    ""
   ],
   [
    "Computation of Generators of Primes Public Key Cryptosystem",
    "RSA"
   ],
   [
    "Different Attacks & Remedies Primality Testing",
    "Pseudoprimality Testing"
   ],
   [
    "Quadratic Residues",
    ""
   ],
   [
    "Randomized Primality Test & Deterministic Polynomial Time Algorithm…",
    "Randomized Primality Test & Deterministic Polynomial Time Algorithm Factorization: Quadratic-Sieve Factoring Algorithm"
   ],
   [
    "Pollard-Rho Method Elliptic Curve Cryptosystem",
    "Theory of Elliptic Curves"
   ],
   [
    "Elliptic Curve Encryption & Decryption Algorithms",
    ""
   ],
   [
    "Security of Elliptic Curves Cryptography",
    ""
   ],
   [
    "Elliptic Curve Factorization Cryptographic Hash Functions",
    "MD5 Message Digest Algorithm"
   ],
   [
    "Secure Hash Algorithm (SHA-1)",
    ""
   ],
   [
    "Security of Hash Functions & Birthday Attack Digital Signatures",
    "Authentication Protocols"
   ],
   [
    "Digital Signature Standards (DSS)",
    ""
   ]
  ],
  "texts": [
   "T. H. Cormen, C. E. Leiserson, R. Rivest and C. Stein, Introduction to Algorithms, 2nd Edition, Prentice Hall, 2002.",
   "Neal Koblitz, A Course in Number Theory and Cryptography, Springer-Verlag, New York, May 2001."
  ],
  "references": [
   "Oded Goldrich, Foundations of Cryptography-Basics, vol-1, Cambridge Univ. Press, 2005.",
   "Oded Goldrich, Foundations of Cryptography-Applications, vol-2, Cambridge Univ. Press, 2005.",
   "R. Motwani and P. Raghavan, Randomized Algorithms, Cambridge University Press, 1995.",
   "William Stallings, Cryptography and Network security: Principles and Practice, 3rd Ed, Prentice Hall, 2003."
  ]
 },
 "CS3681": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to ad hoc networks",
    ""
   ],
   [
    "Routing- Proactive routing protocols, Reactive routing protocols…",
    "Routing- Proactive routing protocols, Reactive routing protocols, backbone, Position based routing, power efficient routing; Introduction to sensor networks and its applications: Architecture and factors influencing the sensor network design"
   ],
   [
    "Routing protocols- data centric routing protocols, hierarchical…",
    "Routing protocols- data centric routing protocols, hierarchical routing protocols, location based routing, energy efficient routing etc; Node Scheduling and coverage issues, topology control"
   ],
   [
    "Querying, data collection and processing, Collaborative information…",
    "Querying, data collection and processing, Collaborative information processing and group connectivity"
   ],
   [
    "Target tracking and identity management using sensor networks",
    ""
   ],
   [
    "Localization .Application & future research Challenges",
    ""
   ]
  ],
  "texts": [
   "Wireless Sensor Networks : A systems perspective By Nirupama Bulusu and Sanjay Jha, editors Artech House, August 2005.",
   "F. Zhao and L. Guibas. Wireless Sensor Networks: An Information Processing Approach. Elsevier/Morgan-Kaufmann, 2004."
  ],
  "references": [
   "Wireless Sensor Networks : Architecture and Protocols By Jr., Edgar H. Callaway.",
   "Wireless Sensor Networks, An Edited Book Editors : C.S Raghavendra, Krishna M. Sivalingam and Taieb Znati."
  ]
 },
 "CS3682": {
  "prerequisite": "",
  "topics": [
   [
    "Syllabus ",
    "Theoretical models of parallel computation: variants of the PRAM model, interconnection networks, synchronous and asynchronous models"
   ],
   [
    "Performance of parallel algorithms",
    ""
   ],
   [
    "Basic techniques",
    "balanced trees, recursive doubling, divide and conquer, partitioning, pipelining, accelerated cascading, symmetry breaking"
   ],
   [
    "List ranking, the Euler tour technique, tree contraction",
    ""
   ],
   [
    "Algorithms for searching, merging and sorting",
    ""
   ],
   [
    "Graph algorithms",
    "Connected Components, Colouring"
   ],
   [
    "Parallel algorithms on interconnection networks and other…",
    "Parallel algorithms on interconnection networks and other architectures"
   ],
   [
    "Algorithms on asynchronous models",
    ""
   ],
   [
    "Limits to parallelizability",
    ""
   ],
   [
    "NC-reductions, P-completeness",
    ""
   ]
  ],
  "texts": [
   "J. Jaja, An Introduction to Parallel Algorithms, Addison Wesley, 1992.",
   "F. T. Leighton, Introduction to Parallel Algorithms and Architectures: Arrays, Trees, Hypercubes, Morgan Kaufmann Publishers, San Mateo,California,1992."
  ],
  "references": [
   "J. H. Reif, Synthesis of Parallel Algorithms, Morgan Kaufmann Publishers, San Mateo, California.",
   "S. G. Akl, Parallel Computation: Models and Methods, Prentice Hall, 1996"
  ]
 },
 "CS3683": {
  "prerequisite": "",
  "topics": [
   [
    "Functional programming",
    "Functions as first class objects, laziness, data-types and pattern matching, classes and overloading, side-effects etc"
   ],
   [
    "Languages like ML and Haskell will be used to describe the concepts",
    ""
   ],
   [
    "Lambda calculus",
    "Syntax, conversions, normal forms, Church-Rosser theorem, combinators"
   ],
   [
    "Implementation issues",
    "Graph reduction, Three Instruction Machine"
   ],
   [
    "Logic programming",
    "Horn clauses, resolution, SLD-refutation, Prolog"
   ],
   [
    "Negation in logic programs and implementation issues",
    ""
   ]
  ],
  "texts": [
   "R. Bird and P. Wadler, Introduction to Functional Programming, 2nd Ed, Prentice-Hall, 1998.",
   "S. L. Peyton-Jones, The Implementation of Functional Programming Languages, Prentice-hall, 1987.(Full Text available online: http://research.microsoft.com/Users/simonpj/Papers/slpj-book-1987/index.htm)",
   "J. W. Lloyd, Foundations of Logic Programming, Springer-Verlag, 2nd Ed. 1987."
  ],
  "references": [
   "J. D. Ullman, Elements of ML Programming, ML 97 Edition, 2nd Ed, Prentice-Hall, 1998.",
   "L. Sterling and E. Shapiro, The Art of Prolog, 2nd Ed, MIT Press, 1994.",
   "J. R. Hindley and H. P. Seldin, Introduction to Combinators and Lambda-calculus, Cambridge University Press, 1988."
  ]
 },
 "CS3684": {
  "prerequisite": "",
  "topics": [
   [
    "Overview of programming language constructs like procedures, jumps…",
    "Overview of programming language constructs like procedures, jumps, non-determinism, continuations"
   ],
   [
    "Introduction to semantic systems",
    ""
   ],
   [
    "Operational semantics",
    "Labelled transition systems, semantics of a simple language"
   ],
   [
    "Denotational semantics",
    "lambda-calculus, semantics of a simple language with loops"
   ],
   [
    "Axiomatic semantics",
    "Hoare logic, semantics of a subs"
   ]
  ],
  "texts": [
   "G. Winskel, Formal Semantics of Programming Languages: An Introduction, MIT Press, Cambridge, 1993."
  ],
  "references": [
   "M. J. C. Gordon, The Denotational description of programming languages: An Introduction, Springer-Verlag, 1979.",
   "D. Gries, Science of Programming, Springer-Verlag, 1981.",
   "D. Friedman, M. Wand and C. Haynes, Essentials of programming languages, 2nd Ed, MIT Press, 2001.",
   "J. R. Hindley and H. P. Seldin, Introduction to Combinators and Lambda-calculus, Cambridge University Press, 1988."
  ]
 },
 "CS3685": {
  "prerequisite": "",
  "topics": [
   [
    "Origins & Overview of Steganography - History of Use, Covert…",
    "Origins & Overview of Steganography - History of Use, Covert Messaging, Null Cipher Messages, Steganography vs. Encryption, Threats Posed by Steganography Use, Steganography in the Media, Availability & Production"
   ],
   [
    "Digital Carriers - Used to Exploit Human Weaknesses, Digital Images…",
    "Digital Carriers - Used to Exploit Human Weaknesses, Digital Images - Palette, True Color, Compressed Lossy, lossless, Formats: BMP, JPG, GIF, PNG, Digital Audio, Converters, Signal Processors, Wav files MP3, Dangers"
   ],
   [
    "Steganography Embedding Tools - Steganography Methods, Data…",
    "Steganography Embedding Tools - Steganography Methods, Data Appending, Formatting Modification, Word Substitution, Color Palette Substitution, 24 Bit LSB Encoding, DCT Modification, PNS Modification, Covert Channels"
   ],
   [
    "Steganalysis - An Overview, The Statistical Properties of Images…",
    "Steganalysis - An Overview, The Statistical Properties of Images, The Visual Steganalytic System, IQM-Based Steganalytic System, Learning Strategies, Introduction of the Support Vector Machine, Neural Networks, Principle Component Analysis, Frequency-Domain Steganalytic System"
   ]
  ],
  "texts": [
   "Information Hiding (Steganography and Watermarking - Attacks and Countermeasures), Johnson, Neil F./ Duric, Zoran/ Jajodia, Sushil , luwer Academic Pub, 2001",
   "Information Hiding Techniques for Steganography and Digital Watermarking ,Katzenbeisser, Stefan (Edt)/ Petitcolas, Fabien, A.P. (Edt) , Artech House, 2000"
  ],
  "references": [
   "Intelligent Watermarking Techniques, J-S Pan, H-C Huang, L.C. Jain, World Scientific Pub. Co., 2004",
   "Aliroo Home page, \"www.aliroo.com 3. \"ImageLock Home page\", www.imagelock.com 4. \"Digimarc Home page\", www.digimarc.com"
  ]
 },
 "CS3686": {
  "prerequisite": "",
  "topics": [
   [
    "Types of data mining problems",
    ""
   ],
   [
    "The process of data mining",
    ""
   ],
   [
    "Statistical evaluation of big data",
    "statistical prediction, performance measures, pitfalls in data-mining evaluation"
   ],
   [
    "Data preparation",
    "data models, data transformations, handling of missing data, time-dependent data, textual data"
   ],
   [
    "Data reduction",
    "feature selection, principal components, smoothing data, case subsampling"
   ],
   [
    "Predictive modeling",
    "mathematical models, linear models, neural nets, advanced statistical models, distance solutions, logic solutions, decision trees, decision rules, model combination"
   ],
   [
    "Solution analyses",
    "graphical trend analyses, comparison of methods"
   ],
   [
    "Case studies",
    ""
   ],
   [
    "Future trends",
    "text mining, visualization, distributed data"
   ],
   [
    "Practical sessions using open-source software",
    ""
   ]
  ],
  "texts": [
   "S. Weiss and N. Indurkhya, Predictive Data-Mining: A Practical Guide, Morgan Kaufmann, 1998."
  ],
  "references": [
   "S. Weiss, N. Indurkhya, T. Zhang and F. Damerau, Text Mining: Predictive Methods for Analyzing Unstructured Information, Springer, 2004."
  ]
 },
 "CS3687": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to Linear Programming",
    "Connections with Geometry"
   ],
   [
    "Simplex Method",
    "Duality Theorem"
   ],
   [
    "Complementary Slackness",
    ""
   ],
   [
    "Farkes' Lemma",
    ""
   ],
   [
    "Revised Simplex Method",
    ""
   ],
   [
    "General LP Problems",
    "Infeasibility"
   ],
   [
    "Sensitivity Analysis",
    ""
   ],
   [
    "Primal-Dual Algorithm",
    "Applications to Network Flow and Matching"
   ],
   [
    "Efficient Algorithm",
    "Linear Programming in fixed dimensions"
   ],
   [
    "Randomized Linear Programming",
    ""
   ],
   [
    "Integer Linear Programming",
    "Total Unimodularity"
   ],
   [
    "Semidefinite Programming",
    "Application to MAXSAT problems"
   ]
  ],
  "texts": [
   "V. Chavtal, Linear Programming, W. H. Freeman and Company, New York, 1983.",
   "C. H. Papadimitriou and K. steiglitz, Combinatorial optimization: Algorithms and Complexity, Dover Publications, Inc., New York, 1998."
  ],
  "references": [
   "M. Grotschel, L. Lovasz and A. Schrijver, Geometric Algorithms and Combinatorial Optimization, John Wiley & Sons, Inc., New York, 1998.",
   "W. Cook, W. H. Cunningham, W. R. Pulleyblank and A. Schrijver, Combinatorial Optimization, John Wiley & Sons, Inc., New York, 1998.",
   "R. Motwani and P. Raghavan, Randomized Algorithms, Cambridge University Press, 1995.",
   "Related publications in Journals/Conferences"
  ]
 },
 "CS3688": {
  "prerequisite": "",
  "topics": [
   [
    "Information theory Fundamentals",
    "Error Correcting Codes: Mathematical Preliminaries"
   ],
   [
    "Linear Block Codes",
    ""
   ],
   [
    "Cyclic Codes",
    ""
   ],
   [
    "BCH Codes",
    ""
   ],
   [
    "Arithmetic Codes",
    ""
   ],
   [
    "Convolutional Codes",
    ""
   ],
   [
    "Unidirectional Error Correcting Codes",
    ""
   ],
   [
    "Applications of Error Correcting Codes. Cryptography",
    "Cryptographic techniques"
   ],
   [
    "Mathematical Preliminaries",
    ""
   ],
   [
    "Symmetric Key cryptography",
    ""
   ],
   [
    "Block Cipher and Stream Cipher",
    ""
   ],
   [
    "Public Key Cryptography",
    ""
   ],
   [
    "Attacks",
    ""
   ],
   [
    "Message Authentication",
    "Digital signatures, MD5, SHA etc"
   ],
   [
    "Key Exchange Schemes",
    ""
   ],
   [
    "E-cash/Money. Data Compression",
    "Compression Techniques"
   ],
   [
    "Hoffman Coding",
    ""
   ],
   [
    "Arithmetic Coding",
    ""
   ],
   [
    "Dictionary Techniques",
    ""
   ],
   [
    "Static Dictionary, Adaptive Dictionary",
    ""
   ],
   [
    "Lossless Image Compression",
    ""
   ],
   [
    "Scalar and Vector Quantization",
    ""
   ],
   [
    "Differential Encoding",
    ""
   ],
   [
    "MPEG",
    ""
   ],
   [
    "JPEG",
    ""
   ],
   [
    "Video Compression",
    ""
   ]
  ],
  "texts": [
   "T. R. N. Rao and E. Fujiwara, Error Control Coding for Computer Systems, Englewood Cliffs, NJ: Prentice Hall, 1989.",
   "B. Schneier, Applied Cryptography, 2nd Ed, John Willey and Sons, 1996.",
   "K. Sayood, Introduction to Data Compression, 2nd Ed, Morgan Kaufmann, 2000."
  ],
  "references": [
   "M. Y. Rhee, Cryptography and Secure Data Communications, McGraw Hill, 1994.",
   "S. Lin and D. J. Costello, Error Control Coding, 2nd Ed, Prentice Hall, 2005.",
   "S. B. Wicker, Error Control systems for Digital Communication System and Storage, Prentice Hall, 1995.",
   "T. C. Bell, J. G. Cleary and I. H. Witten, Text Compression, Advanced Reference Series, Englewood Cliffs, NJ: Prentice Hall, 1990.",
   "R. M. Gray, Entropy and Information Theory, New York: Springer-Verlag, 1990. (Full text available at http://www-ee.stanford.edu/~gray/it.pdf)"
  ]
 },
 "CS4701": {
  "prerequisite": "CS2402",
  "topics": [
   [
    "Introduction and organization of an interactive graphics system",
    ""
   ],
   [
    "Scan conversion",
    "line, circle, and ellipse"
   ],
   [
    "Filling",
    "rectangle, polygon, ellipse, and arc"
   ],
   [
    "Clipping",
    "line, circle, ellipse, and polygon"
   ],
   [
    "Antialiasing",
    "unweighted and weighted area sampling, and Gupta-Sproull methods"
   ],
   [
    "Transformations",
    "2D and 3D, homogeneous coordinates, composite and window-to-viewport transformations"
   ],
   [
    "3D View",
    "projections, specification and implementation of 3D view"
   ],
   [
    "Curves and Surfaces",
    "polygon meshes, parametric cubic curves and bicubic surfaces, Hermite, Bezier, and B-splines curves and surfaces"
   ],
   [
    "Quadric surfaces",
    ""
   ],
   [
    "Solid Modeling",
    "Boolean set operations, spatial partitioning methods (occupancy enumeration, octree, and binary space partitioning tree)"
   ],
   [
    "Hidden line and surface removal",
    "z-buffer, list-priority, and scan line algorithms, algorithms for binary space partitioning trees and octrees, and ray tracing"
   ],
   [
    "Shading",
    "illumination model, polygon shading (interpolated, Goursud, and Phong), texture mapping, shadow determination (scan line and z-buffer algorithms), transparency, global illumination model"
   ],
   [
    "Introduction to GPU and animation",
    ""
   ]
  ],
  "texts": [
   "D. Hearn and M. P. Baker, Computer Graphics with OpenGL, 3/e, Pearson, 2009."
  ],
  "references": [
   "E. Angel. Interactive Computer Graphics: A Top-Down Approach using OpenGL, 5/e, Pearson, 2009.",
   "J. D. Foley, A. Van Dam, S. K. Feiner and J. F. Hughes. Computer Graphics: Principles and Practice in C, 2/e, Addison-Wesley, 1995.",
   "P. Shirley and S. Marschner. Computer Graphics. India Edition, Cengage Learning, 2009. F. S. Hill. Computer Graphics using OpenGL, 3/e, Pearson, 2009."
  ]
 },
 "CS4702": {
  "prerequisite": "CS3603",
  "topics": [
   [
    "Introduction",
    "Basic concepts"
   ],
   [
    "Supervised learning",
    "Supervised learning setup, LMS, Logistic regression, Perceptron, Exponential family, Generative learning algorithms, Gaussian discriminant analysis, Naive Bayes, Support vector machines, Model selection and feature selection, Ensemble methods: Bagging, boosting, Evaluating and debugging learning algorithms"
   ],
   [
    "Learning theory",
    "Bias/variance tradeoff, Union and Chernoff/Hoeffding bounds, VC dimension, Worst case (online) learning"
   ],
   [
    "Unsupervised learning",
    "Clustering K-means, EM. Mixture of Gaussians, Factor analysis, PCA (Principal components analysis), ICA (Independent components analysis)"
   ],
   [
    "Reinforcement learning and control",
    "MDPs. Bellman equations, Value iteration and policy iteration, Linear quadratic regulation (LQR), LQG, Q-learning. Value function approximation, Policy search. Reinforce. POMDPs"
   ]
  ],
  "texts": [
   "Ethem Alpaydin, Introduction to Machine Learning, Second Edition, PHI, 2010",
   "Machine Learning, Tom Mitchell, McGraw Hill, 1997."
  ],
  "references": [
   "P. Langley, Elements of Machine Learning, Morgan Kaufmann, 1995."
  ]
 },
 "CS4771": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to Speech Processing, human and machine speech production",
    "Models for speech production"
   ],
   [
    "Various types of speech sounds and their characteristics, Speech…",
    "Various types of speech sounds and their characteristics, Speech hearing: Mechanism for human hearing: Learning to recognize human sounds, acquired knowledge vs vocabulary - based methods"
   ],
   [
    "Analysis of speech",
    "Frequency and time domain based methods: FFT, computation of pitch, spectrograms, LPC, cepstrum, ZCR, etc"
   ],
   [
    "Representation of acoustic events",
    ""
   ],
   [
    "Components of a Speech recognition system",
    "Input, feature analysis, modelling and decision rule, vocabulary"
   ],
   [
    "Data compression",
    "Vector Quantization, codebook design, Lloyd's quantizer design, K-means algorithm, LBG algorithm for speech"
   ],
   [
    "Speech modelling",
    "Stochastic processes: Markov processes, Hidden Markov modelling"
   ],
   [
    "Components of an HMM, training and building of HMMs",
    "Viterbi algorithm, Baum-Welch algorithm, etc"
   ],
   [
    "Implementation of a speech recognition system",
    "Time/space consideration, designing the interface, self-learning mechanism"
   ]
  ],
  "texts": [
   "L. Rabiner and B. H. Juang, Fundamentals of Speech Recognition, Prentice Hall, 1993.",
   "L. Rabiner and R. W. Schafer, Digital Processing of Speech Signals, Prentice Hall, 1978.",
   "K. Sayood, Introduction to Data Compression, 2nd Ed, Morgan Kaufmann, 2000."
  ],
  "references": [
   "D. O'Shaughnessy, Speech Communications: Human and Machine, 2nd Ed, IEEE Press, 2000.",
   "A. Gersho and R. M. Gray, Vector Quantization and Signal Compression, Kluwer Academic, 1991.",
   "Selected research papers."
  ]
 },
 "CS4782": {
  "prerequisite": "",
  "topics": [
   [
    "Overview, vulnerabilities, risk assessment, incidents",
    ""
   ],
   [
    "Cryptography",
    "Classical Cryptography, Symmetric Cryptography, Public Key (Asymmetric cryptography), Modern Cryptography, Hash Functions, Key Exchange"
   ],
   [
    "Review",
    "Installing Unix and common service daemons (Unix Security, Windows NT Security, Ping, traceroute, TCP Dump, sniffer etc.), Networking"
   ],
   [
    "Security issues",
    "Terminology (Integrity, Availability, Confidentiality, Non-repudiation, Authentication, Authorization/Access Control, accounting, auditing, Passive and Active Attacker, Interruption, Interception, Modification, Fabrication, Social Engineering), Vulnerabilities and Counter Measures (Viruses, worms, Trojan horses, backdoors, unused services, buffer overflows, RPC), Exploits (Buffer overflow, Port Scanning etc)"
   ],
   [
    "Applications Security (System Security, Audit Logs Intrusion…",
    "Applications Security (System Security, Audit Logs Intrusion Detection, Wrappers, Password and remote authorization tools e.g. PGP, S/MIME, SSH, Netscape/SSL, SET, IPsec, Kerberos, Firewalls, VPN etc, Secure (commerce) Transaction over a network, Network Anonymity"
   ],
   [
    "Practical Security Setup & Review",
    "Installing Unix & Common Service Daemons, Unix Security & Windows NT Security, Networking & Security Tools: Ping, Traceroute, TCP Dump, Sniffers"
   ]
  ],
  "texts": [
   "W. Stallings, Cryptography and Network Security: Principles and Practice, 3rd Ed, Prentice Hall, 2003."
  ],
  "references": [
   "B. Schneier, Applied Cryptography, 2nd Ed, John Wiley & Sons, Inc., 1996.",
   "A. Menezes, P. van Oorshot and S. Vanstone, Handbook of Applied Cryptogrphy, CRC Press, 1997.",
   "C. Kauffman, R. Perham and M. Speciner, Network Security: Private Communication in a Public World, Prentice-Hall, 1994.",
   "H. C. A. van Tilborg, Fundamentals of Cryptology, Kluwer Academic Publishers, 2000.",
   "P. Garrett, Making and Breaking Codes: An Introduction to Cryptology, Prentice-Hall, 2001.",
   "P. Wayner, Disappearing Cryptography, 2nd Ed, Morgan Kaufmann, 2002.",
   "W. Cheswick, S. Bellovin and A. Rubin, Firewalls and Internet Security. Repelling the Wiley Hacker, 2nd Ed, Addison-Wesley, 2003.",
   "Related publications in Journals/Conferences."
  ]
 },
 "CS4772": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction",
    "concepts and terminology of information retrieval systems, Significance of information retrieval and storage, Information Retrieval Vs Information Extraction"
   ],
   [
    "Indexing",
    "inverted files, encoding, Zipf's Law, compression, boolean queries"
   ],
   [
    "Fundamental IR models",
    "Boolean, Vector Space, probabilistic, TFIDF, Okapi, language modeling, latent semantic indexing, query processing and refinement techniques"
   ],
   [
    "Performance Evaluation",
    "precision, recall, F-measure"
   ],
   [
    "Classification",
    "Rocchio, Naive Bayes, k-nearest neighbors, support vector machine"
   ],
   [
    "Clustering",
    "partitioning methods, k-means clustering, hierarchical"
   ],
   [
    "Introduction to advanced topics",
    "search, relevance feedback, ranking, query expansion"
   ]
  ],
  "texts": [
   "Christopher D. Manning, Prabhakar Raghavan and Hinrich Schtze, Introduction to Information Retrieval, Cambridge University Press. 2008",
   "Ricardo Baeza-Yates and Berthier Ribeiro-Neto, Modern Information Retrieval, Addison Wesley, 1st edition, 1999."
  ],
  "references": [
   "Soumen Chakrabarti, Mining the Web, Morgan-Kaufmann Publishers, 2002.",
   "Bing Liu, Web Data Mining: Exploring Hyperlinks, Contents, and Usage Data, Springer, Corr. 2nd printing edition, 2009.",
   "David A. Grossman, Ophir Frieder, Information Retrieval: Algorithms and Heuristics, Springer, 2nd edition, 2004.",
   "William B. Frakes, Ricardo Baeza-Yates, Information Retrieval Data Structures and Algorithms, Prentice Hall, 1992.",
   "G. Salton, M. J. McGill, Introduction to Modern Information Retrieval, McGraw-Hill, 1986.",
   "C. J. Van Rijsbergen, Information Retrieval, Butterworth-Heinemann; 2nd edition, 1979."
  ]
 },
 "CS4773": {
  "prerequisite": "",
  "topics": [
   [
    "Lexical Functional Grammar, Tree Adjoining Grammar, Government &…",
    "Lexical Functional Grammar, Tree Adjoining Grammar, Government & Binding, Paninian Grammar"
   ],
   [
    "Comparison of Paninian Grammar with others",
    ""
   ],
   [
    "Logical Semantics, Script, Conceptual Dependency",
    ""
   ],
   [
    "Paragraph, Story, Dialogue understanding",
    ""
   ],
   [
    "Anaphora Resolution",
    ""
   ],
   [
    "Machine Translation with special reference to Indian Languages",
    ""
   ],
   [
    "Natural language interfaces to databases",
    ""
   ],
   [
    "Introduce more new research oriented topics, topics of current…",
    "Introduce more new research oriented topics, topics of current research which will focus on the state- of-the-art in various areas of Natural Language Processing"
   ]
  ],
  "texts": [
   "Grasz, Jones & Webber (Ed.): Readings in Natural Language Processing, Morgan Kaufmann, 1986.",
   "Gazdar & Mellish: Natural Language Processing in PROLOG, Addision Wesley, 1989.",
   "Leonard Bolc. (Ed.): Natural Language Parsing Systems, Springer Verlag, 1987."
  ],
  "references": [
   "McDonald & Bolc. (Ed.): Natural Language Generation Systems, Springer Verlag, 1987.",
   "W. J. Hutchins: Machine Translation - Past, Present & Future, Ellis Horwood, 1986.",
   "Bharati, Chaitanya and Sangal: Natural Language Processing- a Paninian perspective, PHI, 1985."
  ]
 },
 "CS4774": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to robot manipulation",
    ""
   ],
   [
    "Forward and inverse kinematics of robots and some case studies",
    ""
   ],
   [
    "Manipulator dynamics",
    ""
   ],
   [
    "Basics of robot control",
    ""
   ],
   [
    "Task planning with emphasis on computational geometry methods for…",
    "Task planning with emphasis on computational geometry methods for robot path finding, robot arm reachability, grasp planning etc"
   ],
   [
    "Overview of robot vision",
    ""
   ]
  ],
  "texts": [
   "R. J. Schilling, Fundamentals of Robotics: Analysis and Control, Prentice-Hall India 1996."
  ],
  "references": [
   "K. S. Fu, R. C. Gonzalez and C. S. G. Lee, Robotics: Control, Sensing, Vision and Intelligence, McGraw-Hill, 1987.",
   "R. P. Paul, Robot Manipulators: Mathematics, Programming and Control, MIT Press, 1981.",
   "J. C. Latombe, Robot Motion Planning, Kluwer Academic Publishers, 1991."
  ]
 },
 "CS4775": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to IoT",
    "What is IoT, Impact of IoT, IoT Challenges"
   ],
   [
    "IoT network architecture & design",
    "oneM2M, IoTWF, Core functional stack, Data management stack. 'Things' in IoT: Sensors, Actuators, Smart objects, Basics of Sensor Networks"
   ],
   [
    "Communicating smart objects",
    "Communication criteria, IoT access technologies- IEEE 802.15.4, IEEE 802.15.4e, IEEE 802.11ah, IEEE 1901.2a, NB-IoT. IoT Network Layer: IP as IoT network layer, 6LoWPAN, 6Lo, 6TiSCH, RPL. IoT Application Layer: IoT application transport methods, CoAP, MQTT. Data and Analytics for IoT: IoT Middleware, Data analytics for IoT, Big Data analytics tools and technology"
   ],
   [
    "IoT application case study",
    "Smart City, Smart Grid, Smart Transportation, Smart Manufacturing, Smart Healthcare"
   ]
  ],
  "texts": [
   "D. Hanes, G. Salgueiro, P. Grossetete, R. Barton, J. Henry; IoT Fundamentals: Networking Technologies, Protocols, and Use Cases for the Internet of Things, 1st Edition, Pearson India Pvt. Ltd., 2018.",
   "A. Bahga, V. Madisetti; Internet of Things: A Hands-on Approach, 1st Edition, Universities Press (India) Pvt. Ltd., 2015."
  ],
  "references": [
   "Y. Kanetkar, S. Korde; 21 Internet of Things (IOT) Experiments: Learn IoT, the programmer's way, 1st Edition, BPB Publications, 2018."
  ]
 },
 "CS4776": {
  "prerequisite": "",
  "topics": [
   [
    "Digital Watermarking Fundamentals - Spatial-Domain Watermarking",
    ""
   ],
   [
    "Substitution Watermarking in the Spatial Domain",
    ""
   ],
   [
    "Additive Watermarking in the Spatial Domain",
    ""
   ],
   [
    "Frequency-Domain Watermarking",
    ""
   ],
   [
    "Substitution Watermarking in the Frequency Domain",
    ""
   ],
   [
    "Multiplicative Watermarking in the Frequency Domain",
    ""
   ],
   [
    "Watermarking Based on Vector Quantization",
    ""
   ],
   [
    "The Rounding Error Problem",
    ""
   ],
   [
    "The Fragile Watermark",
    ""
   ],
   [
    "The Block-Based Fragile Watermark",
    ""
   ],
   [
    "Weaknesses of the Block-Based Fragile Watermark",
    ""
   ],
   [
    "The Hierarchical Block-Based Fragile Watermark",
    ""
   ],
   [
    "The Robust Watermark",
    ""
   ],
   [
    "The Redundant Embedding Approach",
    ""
   ],
   [
    "The Spread Spectrum Approach",
    ""
   ],
   [
    "Watermarking Attacks and Tools - Image Processing Attacks",
    ""
   ],
   [
    "Attacks by Filtering",
    ""
   ],
   [
    "Attack by Remodulation",
    ""
   ],
   [
    "Attack by JPEG Coding Distortion",
    ""
   ],
   [
    "Attack by JPEG 2000 Compression",
    ""
   ],
   [
    "Geometric Transformation",
    ""
   ],
   [
    "Attack by Image Scaling",
    ""
   ],
   [
    "Attack by Rotation",
    ""
   ],
   [
    "Attack by Image Clipping",
    ""
   ],
   [
    "Attack by Linear Transformation",
    ""
   ],
   [
    "Attack by Bending",
    ""
   ],
   [
    "Attack by Warping",
    ""
   ],
   [
    "Attack by Perspective Projection",
    ""
   ],
   [
    "Attack by Collage",
    ""
   ],
   [
    "Attack by Template",
    ""
   ],
   [
    "Cryptographic Attach",
    ""
   ],
   [
    "Protocol Attacks",
    ""
   ],
   [
    "Watermarking Tools",
    ""
   ]
  ],
  "texts": [
   "Information Hiding (Steganography and Watermarking - Attacks and Countermeasures), Johnson, Neil F./ Duric, Zoran/ Jajodia, Sushil , luwer Academic Pub, 2001",
   "Information Hiding Techniques for Steganography and Digital Watermarking ,Katzenbeisser, Stefan (Edt)/ Petitcolas, Fabien, A.P. (Edt) , Artech House, 2000"
  ],
  "references": [
   "Intelligent Watermarking Techniques, J-S Pan, H-C Huang, L.C. Jain, World Scientific Pub. Co., 2004",
   "Aliroo Home page, \"www.aliroo.com 3. \"ImageLock Home page\", www.imagelock.com 4. \"Digimarc Home page\", www.digimarc.com"
  ]
 },
 "CS4777": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to Big Data Analytics - Big Data Overview",
    ""
   ],
   [
    "State of the Practice in Analytics",
    ""
   ],
   [
    "The Data Scientist",
    ""
   ],
   [
    "Big Data Analytics in Industry Verticals",
    ""
   ],
   [
    "Data Analytics Lifecycle",
    ""
   ],
   [
    "Review of the Basic Data Analytic Methods using R",
    ""
   ],
   [
    "Introduction to R – look at the data",
    ""
   ],
   [
    "Analyzing and Exploring the Data",
    ""
   ],
   [
    "Statistics for Model Building and evaluation",
    ""
   ],
   [
    "Advanced Analytics - K-means clustering",
    ""
   ],
   [
    "Association rules",
    ""
   ],
   [
    "Linear Regression",
    ""
   ],
   [
    "Logistic Regression",
    ""
   ],
   [
    "Naïve Bayes",
    ""
   ],
   [
    "Decision Trees",
    ""
   ],
   [
    "Time Series Analysis",
    ""
   ],
   [
    "Text Analysis",
    ""
   ],
   [
    "Analytics for Unstructured Data (MapReduce and Hadoop)",
    ""
   ],
   [
    "The Hadoop Ecosystem",
    ""
   ],
   [
    "In-database Analytics – SQL Essentials",
    ""
   ],
   [
    "Advanced SQL and MADlib for in-database",
    ""
   ]
  ],
  "texts": [
   "1. \"Big Data\" by Viktor Mayer-Schönberger, Kenneth Cukier, ISBN:978- 0544002692, Eamon Dolan/Houghton Mifflin Harcourt 2013 2. \"NoSQL Distilled: A Brief Guide to the Emerging World of Polyglot Persistence\" by Pramod J. Sadalage, Martin Fowler, ISBN:978- 0321826626, Addison-Wesley, 2012"
  ],
  "references": [
   "1. “Hadoop Operation”, by Eric Sammer, ISBN: 978-1449327057, O’Reilly 2012 2. “MapReduce Design Patterns: Building Effective Algorithms and Analytics for Hadoop and Other Systems”, by Donald Miner, Adam Shook, ISBN: 978-1449327170, O’Reilly 2012 3. “Big Data Now”, by O’Reilly Media Inc., ASIN: B0097E4EBQ, O’Reilly 2012"
  ]
 },
 "CS4778": {
  "prerequisite": "",
  "topics": [
   [
    "Language Processing",
    "Computational Phonology: Issues, Phonological rules, Mapping text to phones, Prosody in TTS, Probabilistic models of pronunciation and Spelling, N-Grams"
   ],
   [
    "Syntax",
    "Word classes and POS tagging, CFG for English, Lexicalized and Probabilistic Parsing"
   ],
   [
    "Semantics",
    "Semantic representation, Semantic and Lexical analysis and Word sense disambiguation, IR. Pragmatics: Discourse, Dialogue agents, Natural Language Generation and Machine translation"
   ],
   [
    "Machine Learning",
    "Data Mining: Association rules, Clustering, Decision Trees"
   ],
   [
    "Text Mining",
    ""
   ],
   [
    "Synergetic techniques",
    "Genetic algorithms and ANN techniques for machine learning"
   ],
   [
    "Applications to bioinformatics",
    ""
   ],
   [
    "Intelligent Interfaces",
    "Incorporating Intelligence: Requirements, design issues"
   ],
   [
    "Applications",
    "Development of Intelligent interfaces for systems - Stand-alone systems like OS, Databases, Physical machines including robots"
   ],
   [
    "Web based applications like Tutoring systems, Web Mining, e-shopping",
    ""
   ]
  ],
  "texts": [
   "D. Jurafsky and J. H. Martin, Speech and language Processing, Pearson Education, 2000.",
   "E. Reiter and R. Dale, Building Natural Language Generation Systems, Cambridge University Press, 2000."
  ],
  "references": [
   "T. M. Mitchell, Machine learning, McGraw-Hill 1997.",
   "J. Han and M. Kamber, Data Mining: Concepts and Techniques, Morgan Kaufmann, 2000"
  ]
 },
 "CS4779": {
  "prerequisite": "",
  "topics": [
   [
    "Introduction to the world wide web - servers, clients, browsers…",
    "Introduction to the world wide web - servers, clients, browsers editors and languages; web technologies like HTML"
   ],
   [
    "Java",
    ""
   ],
   [
    "Javascript",
    ""
   ],
   [
    "Perl",
    ""
   ],
   [
    "CGI; web databases",
    ""
   ],
   [
    "The course will involve programming assignments and research…",
    "The course will involve programming assignments and research projects using HTML"
   ],
   [
    "Perl etc",
    ""
   ]
  ],
  "texts": [
   "K. Arnold, J. Gosling and D. Holmes, The Java Programming Language, 3rd Ed, Addison Wesley, 2000.",
   "P. Deitel and H. Deitel, Java - How to Program, 6th Ed, Prentice-Hall, 2005."
  ],
  "references": [
   "B. Breedlove, Web Programming Unleashed, Sams Net Publishing, 1996.",
   "C. Musciano and B. Kennedy, HTML: The Definitive Guide, 2nd Ed, O'Reilly, May 1997.",
   "L. Wall, T. Christiansen and R. L. Schwartz, Programming Perl, O'Reilly, 1996; also published by Shroff Publishers and Distributors Pvt. Ltd.",
   "S. Gundavaram, CGI Programming on the World Wide Web, O'Reilly, March 1996.",
   "D. Flanagan, Java in a Nutshell, O'Reilly, 1997 (also published by Shroff Publishers and Distributors Pvt. Ltd., Mumbai)",
   "Other references and whitepapers on Java, HTML etc."
  ]
 },
 "CS4781": {
  "prerequisite": "",
  "topics": [
   [
    "Study of major Operating System issues such as Memory Management…",
    "Study of major Operating System issues such as Memory Management, Process Management and Scheduling, File Systems, Networking by looking at the internals of actual systems such as Unix, Linux, NT etc"
   ],
   [
    "Issues in design of distributed operating systems",
    ""
   ],
   [
    "Selected case studies such as Amoeba, Chorus, Mach etc",
    ""
   ]
  ],
  "texts": [
   "M. K. McKusick et al., The Design and Implementation of the 4.4 BSD Operating System, Addison Wesley, 1996."
  ],
  "references": [
   "B. Goodheart and J. Cox, The Magic Garden Explained: The Internals of Unix System V Release 4, Prentice Hall 1994.",
   "U. Vahalia, Unix Internals: The New Frontiers, Prentice Hall, 1996.",
   "P. K. Sinha, Distributed Operating Systems, Wiley-IEEE Press, 1996.",
   "H. Custer, Inside Windows NT, 2nd Ed, Microsoft Press, 1998."
  ]
 },
 "CS4753": {
  "prerequisite": "CS3603",
  "topics": [
   [
    "Introduction",
    "Basic concepts"
   ],
   [
    "Supervised learning",
    "Supervised learning setup, LMS, Logistic regression, Perceptron, Exponential family, Generative learning algorithms, Gaussian discriminant analysis, Naive Bayes, Support vector machines, Model selection and feature selection, Ensemble methods: Bagging, boosting, Evaluating and debugging learning algorithms"
   ],
   [
    "Learning theory",
    "Bias/variance tradeoff, Union and Chernoff/Hoeffding bounds, VC dimension, Worst case (online) learning"
   ],
   [
    "Unsupervised learning",
    "Clustering K-means, EM. Mixture of Gaussians, Factor analysis, PCA (Principal components analysis), ICA (Independent components analysis)"
   ],
   [
    "Reinforcement learning and control",
    "MDPs. Bellman equations, Value iteration and policy iteration, Linear quadratic regulation (LQR), LQG, Q-learning. Value function approximation, Policy search. Reinforce. POMDPs"
   ]
  ],
  "texts": [
   "Ethem Alpaydin, Introduction to Machine Learning, Second Edition, PHI, 2010",
   "Machine Learning, Tom Mitchell, McGraw Hill, 1997."
  ],
  "references": [
   "P. Langley, Elements of Machine Learning, Morgan Kaufmann, 1995."
  ]
 },
 "CS4852": {
  "prerequisite": "CS2301",
  "topics": [
   [
    "Introduction to intelligent agents",
    ""
   ],
   [
    "Problem Solving",
    "Searching, Intelligent search methods, Game Playing"
   ],
   [
    "Knowledge and Reasoning",
    "Building a Knowledge Base"
   ],
   [
    "Inference in First Order Logic, Logical reasoning systems",
    ""
   ],
   [
    "Planning",
    ""
   ],
   [
    "Uncertain Knowledge and Reasoning, Probabilistic Reasoning Systems",
    ""
   ],
   [
    "Learning from Observations",
    "Inductive Learning, Learning Decision Trees, Computational Learning Theory, Explanation Based Learning"
   ],
   [
    "Genetic algorithms, Artificial Neural Networks and Fuzzy Approaches",
    ""
   ],
   [
    "Introduction to Natural Language Processing",
    ""
   ],
   [
    "The course will include programming projects involving programming…",
    "The course will include programming projects involving programming in Lisp, Prolog and C++"
   ]
  ],
  "texts": [
   "S. Russell and P. Norvig, Artificial Intelligence: A Modern Approach, 2nd Ed, Prentice Hall, 2003."
  ],
  "references": [
   "E. Rich and K. Knight, Artificial Intelligence, McGraw Hill, 1991.",
   "P. H. Winston and B. K. P. Horn, Lisp, 3rd Ed, Addison-Wesley, 1989.",
   "P. Norvig, Paradigms of Artificial Intelligence Programming: Case studies in Common Lisp, Morgan Kauffman, 1991."
  ]
 }
};
