/* Project standarts: 
--loging standarts:
--naming standarts:
function, variable, method => Camel case
class => PASCAL
folder-KEBAB
css => SNAKE 


ERROR handlings:
*/

/*
Traditional API 
REST Api 
Graphql API
*/

//MITTASK

// // MITTASK

// TASK ZJ:

// Shunday function yozing, u berilgan array ichidagi
// raqamlarni qiymatini hisoblab qaytarsin.

// MASALAN: reduceNestedArray([1, [1, 2, [4]]]); return 8;

// Yuqoridagi misolda, array nested bo'lgan holdatda ham,
// bizning function ularning yig'indisini hisoblab qaytarmoqda.
function reduceNestedArray(arr: (number | any[])[]): number {
  return arr.reduce<number>((sum, item) => {
    if (typeof item === "number") return sum + item;
    if (Array.isArray(item)) return sum + reduceNestedArray(item);
    return sum;
  }, 0);
}

console.log(reduceNestedArray([1, [1, 2, [4]]]));
console.log(reduceNestedArray([1, 2, [3, 4], [5, [6]]]));

// TASK ZI

// Shundan function yozing, bu function 3 soniydan so'ng
// "Hello World!" so'zini qaytarsin.

// MASALAN: delayHelloWorld("Hello World"); return "Hello World";

// function delayMessage(message: string): Promise<string> {
//   return new Promise((resolve) => {
//     setTimeout(() => {
//       resolve(message);
//     }, 3000);
//   });
// }

// async function run(): Promise<void> {
//   const result: string = await delayMessage("Hello World!");
//   console.log(result);
// }

// run();

// TASK-ZG:

// Shunday function yozing, u berilgan string parametrni snake casega otkazib qaytarsin.
// MASALAN: capitalizeWords('name should be a string') return 'name_should_be_a_string'.

// function toSnakeCase(str: string): string {
//   return str.trim().toLowerCase().replace(/\s+/g, "_");
// }
// const result = toSnakeCase("name should be a string");
// console.log(result);
// // TASK-ZF:

// Shunday function yozing, uni string parametri bolsin. String ichidagi har bir sozni bosh harflarini katta harf qilib qaytarsin lekin 1 yoki 2 harfdan iborat sozlarni esa oz holicha qoldirsin.
// MASALAN: capitalizeWords('name should be a string') return 'Name Should be a String'

// function capitalizeWords(str: string): string {
//   return str
//     .split(" ")
//     .map((word) => {
//       if (word.length <= 2) return word;

//       return word.charAt(0).toUpperCase() + word.slice(1);
//     })
//     .join(" ");
// }

// console.log(capitalizeWords("name should be a string"));

// TASK ZE:

// Shunday function yozing, uni  string parametri bolsin. String ichida takrorlangan harflarni olib tashlab qolganini qaytarsin
// MASALAN: removeDuplicate('stringg') return 'string'.

// function removeDuplicate(str: string): string {
//   return [...new Set(str)].join("");
// }

// console.log(removeDuplicate("stringg"));

// TASK ZD

// Shunday function yozing. Bu function o'ziga, parametr sifatida
// birinchi oddiy number, keyin yagona array va uchinchi bo'lib oddiy number
// qabul qilsin. Berilgan birinchi number parametr, arrayning tarkibida indeks bo'yicha hisoblanib,
// shu aniqlangan indeksni uchinchi number parametr bilan alashtirib, natija sifatida
// yangilangan arrayni qaytarsin.

// MASALAN: changeNumberInArray(1, [1,3,7,2], 2) return [1,2,7,2];

// Yuqoridagi misolda, birinchi raqam bu '1' va arrayning '1'chi indeksi bu 3.
// Bizning function uchinchi berilgan '2' raqamini shu '3' bilan almashtirib,
// yangilangan arrayni qaytarmoqda.

// function changeNumberInArray(
//   index: number,
//   arr: number[],
//   newValue: number,
// ): number[] {
//   arr[index] = newValue;
//   return arr;
// }

// console.log(changeNumberInArray(1, [1, 3, 7, 2], 2));

// TASK ZC

// Selisy (°C) shkalasi bo'yicha raqam qabul qilib, uni
// Ferenhayt (°F) shkalisaga o'zgaritib beradigan function yozing.

// MASALAN: celsiusToFahrenheit(0) return 32;
// MASALAN: celsiusToFahrenheit(10) return 50;

// Yuqoridagi misolda, 0°C, 32°F'ga teng.
// Yoki 10 gradus Selsiy, 50 Farenhaytga teng.

// °C va °F => Tempraturani o'lchashda ishlatiladigan o'lchov birligi.

// function celsiusToFahrenheit(n: number): number {
//   return n * (9 / 5) + 32;
// }
// console.log(celsiusToFahrenheit(0));
// console.log(celsiusToFahrenheit(10));

// TASK-ZB:

// Shunday function yozing, uni 2 ta number parametri bolsin va berilgan sonlar orasidan random raqam return qilsin

// MASALAN: randomBetween(30, 50) return 45

// function randomBetween(min: number, max: number): number {
//   return Math.floor(Math.random() * (max - min + 1)) + min;
// }

// const number = randomBetween(30, 50);
// console.log(number);

// TASK Z

// Shunday function yozing. Bu function sonlardan iborat array
// qabul qilsin. Function'ning vazifasi array tarkibidagi juft
// sonlarni topib ularni yig'disini qaytarsin.

// MASALAN:
// sumEvens([1, 2, 3]); return 2;
// sumEvens([1, 2, 3, 2]); return 4;

// Yuqoridagi misolda, bizning funktsiya
// berilayotgan array tarkibidagi sonlar ichidan faqatgina juft bo'lgan
// sonlarni topib, ularni hisoblab yig'indisini qaytarmoqda.   ts da ishlayman shuni ham inobatga ol

// function sumEvens(arr: number[]): number {
//   return arr.filter((num) => num % 2 === 0).reduce((sum, num) => sum + num, 0);
// }
// console.log(sumEvens([1, 2, 3]));
// console.log(sumEvens([1, 2, 3, 2]));
// // TASK Y

// Shunday function yozing, uni 2'ta array parametri bo'lsin.
// Bu function ikkala arrayda ham ishtirok etgan bir xil
// qiymatlarni yagona arrayga joylab qaytarsin.

// MASALAN: findIntersection([1,2,3], [3,2,0]) return [2,3]

// Yuqoridagi misolda, argument sifatida berilayotgan array'larda
// o'xshash sonlar mavjud. Function'ning vazifasi esa ana shu
// ikkala array'da ishtirok etgan o'xshash sonlarni yagona arrayga
// joylab return qilmoqda.   ts da ishlayman shunga moslap ber

// function findIntersection(arr1: number[], arr2: number[]): number[] {
//   return arr1.filter((value) => arr2.includes(value));
// }
// console.log(findIntersection([1, 2, 3], [3, 2, 0]));

// TASK X
// Shunday function yozing, uni object va string parametrlari bo'lsin.
// Bu function, birinchi object parametri tarkibida, kalit sifatida ikkinchi string parametri
// necha marotaba takrorlanganlini sanab qaytarsin.
// Eslatma => Nested object'lar ham sanalsin
// MASALAN: countOccurrences({model: 'Bugatti', steer: {model: 'HANKOOK', size: 30}}, 'model') return 2
// Yuqoridagi misolda, birinchi argument object, ikkinchi argument 'model'.
// Funktsiya, shu ikkinchi argument 'model', birinchi argument object
// tarkibida kalit sifatida 2 marotaba takrorlanganligi uchun 2 soni return qilmoqda

// function countOccurrences(obj: Record<string, unknown>, key: string): number {
//   let count = 0;

//   for (const k in obj) {
//     if (k === key) count++;
//     if (typeof obj[k] === "object" && obj[k] !== null) {
//       count += countOccurrences(obj[k] as Record<string, unknown>, key);
//     }
//   }

//   return count;
// }

// const result = countOccurrences(
//   { model: "Bugatti", steer: { model: "HANKOOK", size: 30 } },
//   "model",
// );

// console.log(result);
// function countOccurrences(obj: any, str: string): number {
//   let count = 0;

//   for (let key in obj) {
//     if (key === str) {
//       count += 1;
//     }

//     const value = obj[key];

//     if (typeof value === "object" && value !== null) {
//       count += countOccurrences(value, str);
//     }
//   }

//   return count;
// }
// console.log(
//   countOccurrences(
//     { model: "Bugatti", steer: { model: "HANKOOK", size: 30 } },
//     "model",
//   ),
// );

// TASK W

// Shunday function yozing, u o'ziga parametr sifatida
// yagona array va number qabul qilsin. Siz tuzgan function
// arrayni numberda berilgan uzunlikda kesib bo'laklarga
// ajratgan holatida qaytarsin.
// MASALAN: chunkArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3);
// return [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10]];

// Yuqoridagi namunada berilayotgan array ikkinchi parametr 3'ga
// asoslanib 3 bo'lakga bo'linib qaytmoqda. Qolgani esa o'z holati qolyapti
// function chunkArray(array: any[], number: number): any[][] {
//   const result = [];

//   for (let i = 0; i < array.length; i += number) {
//     result.push(array.slice(i, i + number));
//   }

//   return result;
// }
// console.log(chunkArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3));

// TASK V

// Shunday function yozing, uni string parametri bo'lsin.
// Va bu function stringdagi har bir harfni o'zi bilan
// necha marotaba taktorlanganligini ko'rsatuvchi object qaytarsin.

// MASALAN: countChars("hello") return {h: 1, e: 1, l: 2, o: 1}

// Yuqoridagi misolda, 'hello' so'zi tarkibida
// qatnashgan harflar necha marotaba takrorlangini bilan
// object sifatida qaytarilmoqda.   tsx da ishlayman turli xil yollarini korsat

// function countChars(str: string): Record<string, number> {
//   const result: Record<string, number> = {};

//   for (const char of str) {
//     result[char] = (result[char] || 0) + 1;
//   }

//   return result;
// }

// console.log(countChars("hello"));

// TASK U

// Shunday function tuzing, uni number parametri bo'lsin.
// Va bu function berilgan parametrgacha, 0'dan boshlab
// oraliqda nechta toq sonlar borligini aniqlab return qilsi.

// MASALAN: sumOdds(9) return 4; sumOdds(11) return 5;

// Yuqoridagi birinchi misolda, argument sifatida, 9 berilmoqda.
// Va 0'dan boshlab sanaganda 9'gacha 4'ta toq son mavjud.
// Keyingi namunada ham xuddi shunday xolat takrorlanmoqda.

// function sumOdds(n: number): number {
//   if (n <= 0) return 0;
//   return Math.floor(n / 2);
// }

// console.log(sumOdds(9));
// console.log(sumOdds(11));

// Assalomu alaykum MIT

// Sizni kirib kelayotgan Muqaddas Ro’za Ramazon oyi bilan tabriklaymiz. Ushbu oydan unumli foydalanish maqsadida, ilm olish va iymonimiz mustahkamlash uchun hamda Tarobeh namozlarini o’z vaqtida oqish uchun talabalarimiz uchun imkoniyat yaratish maqsadida MIT mashgulotlatimizni biroz ozgartirsak degandik.

// @DEVEXACADEMY

// function mergeSortedArrays(a: number[], b: number[]): number[] {
//   return a.concat(b).sort((x, y) => x - y);
// }
// console.log("MITASK-T:", mergeSortedArrays([0, 3, 4, 31], [4, 6, 30]));

// TASK-S:

// Shunday function yozing, u numberlardan tashkil topgan array qabul qilsin va osha numberlar orasidagi tushib qolgan sonni topib uni return qilsin
// MASALAN: missingNumber([3, 0, 1]) return 2

// function missingNumber(numbers: number[]): number {
//   numbers.sort((a, b) => a - b);

//   for (let i = 0; i < numbers.length; i++) {
//     if (numbers[i] !== i) {
//       return i;
//     }
//   }

//   return numbers.length;
// }

// console.log(missingNumber([3, 0, 1]));
// console.log(missingNumber([0, 1]));
// console.log(missingNumber([9, 6, 4, 2, 3, 5, 7, 0, 1]));

// TASK P:

// Parametr sifatida yagona object qabul qiladigan function yozing.
// Qabul qilingan objectni nested array sifatida convert qilib qaytarsin

// MASALAN: objectToArray( {a: 10, b: 20}) return [['a', 10], ['b', 20]]

// function objectToArray(obj: Record<string, any>): [string, any][] {
//   return Object.entries(obj);
// }

// const result = objectToArray({ a: 10, b: 20 });
// console.log(result);

// TASK O:

// Shunday function yozing va u har xil qiymatlardan iborat array qabul qilsin.
// Va array ichidagi sonlar yig'indisini hisoblab chiqgan javobni qaytarsin

// MASALAN: calculateSumOfNumbers([10, "10", {son: 10}, true, 35]); return 45

// Yuqoridagi misolda array tarkibida faqatgina ikkita yagona son mavjud bular 10 hamda 35
// Qolganlari nested bo'lib yoki type'lari number emas.

// function calculateSumOfNumbers(arr: any[]): number {
//   return arr.reduce((sum: number, item: any) => {
//     if (typeof item === "number") {
//       sum += item;
//     }
//     return sum;
//   }, 0);
// }

// console.log(calculateSumOfNumbers([10, "10", { son: 10 }, true, 35]));

// TASK N:

// Shunday function yozing, u string qabul qilsin va string palindrom yani togri oqilganda ham, orqasidan oqilganda ham bir hil oqiladigan soz ekanligini aniqlab boolean qiymat qaytarsin.

// MASALAN: palindromCheck("dad") return true;  palindromCheck("son") return false;

// function palindromCheck(word: string): boolean {
//   for (let i = 0; i < word.length / 2; i++) {
//     if (word[i] !== word[word.length - 1 - i]) {
//       return false;
//     }
//   }
//   return true;
// }

// console.log(palindromCheck("dad"));
// console.log(palindromCheck("son"));

//TASK M:

//Shunday function yozing, u raqamlardan tashkil topgan array qabul qilsin va array ichidagi har bir raqam uchun raqamni ozi va hamda osha raqamni kvadratidan tashkil topgan object hosil qilib, hosil bolgan objectlarni array ichida qaytarsin.
//MASALAN: getSquareNumbers([1, 2, 3]) return [{number: 1, square: 1}, {number: 2, square: 4}, {number: 3, square: 9}];

// type SquareNumber = {
//   number: number;
//   square: number;
// };

// function getSquareNumbers(arr: number[]): SquareNumber[] {
//   return arr.map((num) => ({
//     number: num,
//     square: num * num,
//   }));
// }

// console.log(getSquareNumbers([7, 4, 11]));

// TASK L:

// Shunday function yozing, u string qabul qilsin va string ichidagi hamma sozlarni chappasiga yozib va sozlar ketma-ketligini buzmasdan stringni qaytarsin.
// MASALAN: reverseSentence("we like coding!") return "ew ekil gnidoc";

// function reverseSentence(sentence: string): string {
//   return sentence
//     .split(" ")
//     .map((word) => word.split("").reverse().join(""))
//     .join(" ");
// }
// console.log(reverseSentence("ABRAHAM"));
// console.log(reverseSentence("UZBEKISTAN"));
// // TASK K:

// Shunday function yozing, u string qabul qilsin va string ichidagi unli harflar sonini qaytarsin.
// MASALAN: countVowels("string") return 1;

// function countVowels(str: string): number {
//   return str
//     .toLowerCase()
//     .split("")
//     .filter((ch) => "aeiou".includes(ch)).length;
// }

// console.log(countVowels("ANTIAOXIDANT"));
// console.log(countVowels("BACKEND"));
// console.log(countVowels("ABRAHAM"));

// TASK J:

// Shunday function tuzing, u string qabul qilsin.
// Va string ichidagi eng uzun so'zni qaytarsin.

// MASALAN: findLongestWord("I came from Uzbekistan!"); return "Uzbekistan!"

// Yuqoridagi text tarkibida 'Uzbekistan'
// eng uzun so'z bo'lganligi uchun 'Uzbekistan'ni qaytarmoqda

// function findLongestWord(text: string): string {
//   const words = text.split(" ");
//   let longestWord = "";

//   for (const word of words) {
//     if (word.length > longestWord.length) {
//       longestWord = word;
//     }
//   }

//   return longestWord;
// }

// console.log(findLongestWord("I Studying from Uzbekistan!"));
// console.log(findLongestWord("Social media is full of penguin edits"));

// TASK-I:

// Shunday function tuzing, u parametrdagi array ichida eng ko'p
// takrorlangan raqamni topib qaytarsin.

// MASALAN: majorityElement([1, 2, 3, 4, 5, 4, 3, 4]); return 4

// Yuqoridag misolda argument sifatida kiritilayotgan array tarkibida 4 soni ko'p takrorlanganligi uchun 4'ni return qilmoqda.

// function majorityElement(arr: number[]): number | null {
//   const count: Record<number, number> = {};
//   let maxCount: number = 0;
//   let result: number | null = null;

//   for (const num of arr) {
//     count[num] = (count[num] ?? 0) + 1;

//     if (count[num] > maxCount) {
//       maxCount = count[num];
//       result = num;
//     }
//   }

//   return result;
// }

// console.log(majorityElement([1, 2, 3, 4, 5, 4, 3, 4]));
// console.log(majorityElement([1, 3, 3, 4, 3, 4, 3, 8]));

// TASK H2:

// Shunday function tuzing, unga string argument pass bolsin.
//   Function ushbu agrumentdagi digitlarni yangi stringda return qilsin

// MASALAN: getDigits("m14i1t") return qiladi "141"

// function getDigits(parametr: string) {
//   return parametr.split("").filter((word) => word >= "0" && word <= "9");
// }
// console.log(getDigits("m14i1t"));
// console.log(getDigits("nlk43nb6dfn9"));

// TASK G:

// Yagona parametrga ega function tuzing.
// Va bu function parametr orqalik integer ma'lumot turlariga ega bo'lgan bir arrayni qabul qilsin.
// Ushbu function bizga arrayning tarkibidagi birinchi eng katta qiymatning indeksini qaytarsin.

// MASALAN: getHighestIndex([5, 21, 12, 21 ,8]); return qiladi 1 sonini
// Yuqoridagi misolda, birinchi indeksda 21 joylashgan.
// Va bu 21 soni arrayning tarkibidagi birinchi eng katta son hisobladi va bizga uning indeksi 1 qaytadi.

// function getHighestIndex(arr) {
//   let max = arr[0];
//   let index = 0;

//   for (let i = 1; i < arr.length; i++) {
//     if (arr[i] > max) {
//       max = arr[i];
//       index = i;
//     }
//   }

//   return index;
// }

// console.log(getHighestIndex([5, 21, 12, 21, 8]));
// console.log(getHighestIndex([5, 21, 12, 31, 8]));

//TASK H:

// shunday function tuzing, u integerlardan iborat arrayni argument sifatida qabul qilib,
//  faqat positive qiymatlarni olib string holatda return qilsin

// MASALAN: getPositive([1, -4, 2]) return qiladi "12"

// function getPositive(arr: number[]): string {
//   return arr
//     .filter(num => num > -1)
//     .join('');
// }

// console.log(getPositive([1, -4, 2]));
// console.log(getPositive([-1, -2, 5,0, 7]));

// function getPositive(nums: number[]) {
//   return nums.filter((el) => el > 0).join("");
// }
// console.log(getPositive([1, -4, 2]));
// console.log(getPositive([3, -2,-7]));
