// يُحقن بعد تحميل الصفحة: يحوّل تنزيلات blob (تصدير بنك الأسئلة) إلى حفظ ملف حقيقي على الهاتف
(function () {
  if (window.__androidBridgeReady || !window.AndroidBridge) return;
  window.__androidBridgeReady = true;
  var blobs = {};
  var origCreate = URL.createObjectURL.bind(URL);
  URL.createObjectURL = function (obj) {
    var u = origCreate(obj);
    if (obj instanceof Blob) blobs[u] = obj;
    return u;
  };
  var origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var b = blobs[this.getAttribute('href')] || blobs[this.href];
    if (b && this.hasAttribute('download')) {
      var name = this.getAttribute('download') || 'file';
      var r = new FileReader();
      r.onload = function () {
        window.AndroidBridge.saveFile(name, b.type || 'application/octet-stream', String(r.result));
      };
      r.readAsText(b);
      return;
    }
    return origClick.call(this);
  };
})();
