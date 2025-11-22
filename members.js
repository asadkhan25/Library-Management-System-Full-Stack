// members.js
let members = [
  { id: 1, name: "Asad", email: "asad@example.com", borrowedBooks: [] },
  { id: 2, name: "Ali", email: "ali@example.com", borrowedBooks: [] },
  { id: 3, name: "Sara", email: "sara@example.com", borrowedBooks: [] }
];

let nextMemberId = 4;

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
