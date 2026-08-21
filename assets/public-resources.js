(function () {
  'use strict';
  const data = window.TAYA_TRUSTED_SERVICE_DATA || { services: [] };
  window.TAYA_PUBLIC_RESOURCES = Object.freeze((data.services || []).map(function (item) { return Object.freeze(item); }));
}());
