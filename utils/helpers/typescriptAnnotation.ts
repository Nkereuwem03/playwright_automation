/**
 * Demo TypeScript helpers.
 *
 * Notes:
 * - This file is not used by the Playwright tests directly.
 */

// Basic type annotations (examples)
let message: string = "Hello";
message = "Hello World";

let age: number = 25;
age = 30;

const isStudent: boolean = true;

const fruits: string[] = ["Apple", "Banana", "Orange"];

const person: { name: string; age: number } = {
  name: "John",
  age: 25,
};

const greet = (name: string): string => {
  return `Hello, ${name}!`;
};

const sum = (a: number, b: number): number => {
  return a + b;
};

// Example of an `any[]` array and re-assignment (demonstration only)
let data: any[] = ["1", 1, true, { name: "John" }];
data = [true, 2, "Hello", { age: 30 }];

/**
 * Returns the length only for string values; otherwise returns 0.
 */
const getLength = (value: string | number): number => {
  if (typeof value === "string") {
    return value.length;
  }
  return 0;
};

/**
 * Prints a message to stdout.
 */
const printMessage = (message: string): void => {
  console.log(message);
};

/**
 * Fetches JSON data from a URL.
 */
const fetchData = async (url: string): Promise<any> => {
  const response = await fetch(url);
  const data = await response.json();
  return data;
};

/**
 * Logs arbitrary data.
 */
const processData = (data: any): void => {
  console.log(data);
};

const logIsEven = (num: number): void => {
  console.log(num % 2 === 0);
};

logIsEven(4);
logIsEven(7);

export {
  greet,
  sum,
  getLength,
  printMessage,
  fetchData,
  processData,
  logIsEven,
  isStudent,
  fruits,
  person,
};
