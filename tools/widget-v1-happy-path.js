// ЛР11. ВЕРСІЯ 1 (першопочаткова, «Happy Path»): рахує правильно на правильних даних.
// Збережена для звіту: саме її я тестувала на Edge Cases. НЕ підключена до сайту.
var price, discount, wears, months, resale, net, total, cpw, care, tailor;
function calculate() {
  price = parseFloat(document.getElementById('cpw-price').value);
  discount = parseInt(document.getElementById('cpw-discount').value);
  wears = parseInt(document.getElementById('cpw-wears').value);
  months = parseInt(document.getElementById('cpw-months').value);
  resale = parseFloat(document.getElementById('cpw-resale').value);
  care = { none: 0, home: 20, dry: 80 }[document.getElementById('cpw-care').value] * 100;
  tailor = document.getElementById('cpw-tailor').checked ? 350 : 0;
  var name = document.getElementById('cpw-name').value;
  var discounted = price * (1 - discount / 100);
  net = discounted - resale + care * months / 100 + tailor;
  total = wears * months;
  cpw = net / total;
  document.getElementById('cpw-result').innerHTML = cpw.toFixed(2) + ' грн';
  document.getElementById('cpw-discounted').innerHTML = discounted.toFixed(2) + ' грн';
  document.getElementById('cpw-net').innerHTML = net.toFixed(2) + ' грн';
  document.getElementById('cpw-total-wears').innerHTML = total;
  document.getElementById('cpw-note').innerHTML = 'Річ: ' + name;
}
['name', 'price', 'discount', 'wears', 'months', 'resale', 'care', 'tailor'].forEach(function (id) {
  document.getElementById('cpw-' + id).addEventListener('input', calculate);
});
