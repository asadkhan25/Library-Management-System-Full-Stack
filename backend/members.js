// members.js
let members = [
  {
    id: 1, name: "Ahmed Ali", email: "ahmed.ali@example.com", borrowedBooks: [
      { bookId: 1, issueDate: "2024-12-10 14:30", returnDate: null }
    ]
  },
  {
    id: 2, name: "Fatima Khan", email: "fatima.khan@example.com", borrowedBooks: [
      { bookId: 3, issueDate: "2024-12-08 10:15", returnDate: null },
      { bookId: 7, issueDate: "2024-12-05 09:20", returnDate: "2024-12-15 16:45" }
    ]
  },
  { id: 3, name: "Hassan Raza", email: "hassan.raza@example.com", borrowedBooks: [] },
  {
    id: 4, name: "Ayesha Malik", email: "ayesha.malik@example.com", borrowedBooks: [
      { bookId: 6, issueDate: "2024-12-12 11:00", returnDate: null }
    ]
  },
  {
    id: 5, name: "Bilal Ahmed", email: "bilal.ahmed@example.com", borrowedBooks: [
      { bookId: 10, issueDate: "2024-12-01 08:30", returnDate: "2024-12-10 14:20" }
    ]
  },
  {
    id: 6, name: "Zainab Hussain", email: "zainab.hussain@example.com", borrowedBooks: [
      { bookId: 15, issueDate: "2024-12-14 13:45", returnDate: null }
    ]
  },
  { id: 7, name: "Usman Tariq", email: "usman.tariq@example.com", borrowedBooks: [] },
  {
    id: 8, name: "Mariam Siddiqui", email: "mariam.siddiqui@example.com", borrowedBooks: [
      { bookId: 11, issueDate: "2024-12-09 15:30", returnDate: null }
    ]
  },
  {
    id: 9, name: "Hamza Iqbal", email: "hamza.iqbal@example.com", borrowedBooks: [
      { bookId: 2, issueDate: "2024-11-28 10:00", returnDate: "2024-12-08 11:15" }
    ]
  },
  {
    id: 10, name: "Sana Farooq", email: "sana.farooq@example.com", borrowedBooks: [
      { bookId: 17, issueDate: "2024-12-13 12:20", returnDate: null }
    ]
  },
  { id: 11, name: "Imran Shah", email: "imran.shah@example.com", borrowedBooks: [] },
  {
    id: 12, name: "Nida Aslam", email: "nida.aslam@example.com", borrowedBooks: [
      { bookId: 5, issueDate: "2024-12-11 09:45", returnDate: null }
    ]
  },
  {
    id: 13, name: "Faisal Mahmood", email: "faisal.mahmood@example.com", borrowedBooks: [
      { bookId: 12, issueDate: "2024-12-02 14:10", returnDate: "2024-12-12 10:30" }
    ]
  },
  { id: 14, name: "Hira Nawaz", email: "hira.nawaz@example.com", borrowedBooks: [] },
  {
    id: 15, name: "Kamran Yousaf", email: "kamran.yousaf@example.com", borrowedBooks: [
      { bookId: 18, issueDate: "2024-12-15 16:00", returnDate: null }
    ]
  },
  {
    id: 16, name: "Rabia Jamil", email: "rabia.jamil@example.com", borrowedBooks: [
      { bookId: 8, issueDate: "2024-12-07 11:30", returnDate: null }
    ]
  },
  { id: 17, name: "Saad Butt", email: "saad.butt@example.com", borrowedBooks: [] },
  {
    id: 18, name: "Amna Riaz", email: "amna.riaz@example.com", borrowedBooks: [
      { bookId: 20, issueDate: "2024-12-16 10:15", returnDate: null }
    ]
  },
  {
    id: 19, name: "Talha Aziz", email: "talha.aziz@example.com", borrowedBooks: [
      { bookId: 4, issueDate: "2024-11-30 13:00", returnDate: "2024-12-14 15:20" }
    ]
  },
  {
    id: 20, name: "Laiba Zahid", email: "laiba.zahid@example.com", borrowedBooks: [
      { bookId: 16, issueDate: "2024-12-17 14:45", returnDate: null }
    ]
  }
];


let nextMemberId = 21;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function getAllMembers() {
  return members;
}

export function getMemberById(id) {
  return members.find(m => m.id === id);
}

export function addMember(data) {
  const { name, email } = data;
  if (!name || !email || !isValidEmail(email)) return null;
  const newMember = { id: nextMemberId++, name, email, borrowedBooks: [] };
  members.push(newMember);
  return newMember;
}

export function updateMember(id, data) {
  const member = getMemberById(id);
  if (!member) return null;
  const { name, email } = data;
  if (!name || !email || !isValidEmail(email)) return null;
  member.name = name;
  member.email = email;
  return member;
}

export function deleteMember(id) {
  const index = members.findIndex(m => m.id === id);
  if (index === -1) return false;
  members.splice(index, 1);
  return true;
}
