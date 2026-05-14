console.log("Products frontend javascript file");

const productSizeOptions = {
  APPAREL: [
    ["XS", "XS - Extra Small"],
    ["S", "S - Small"],
    ["M", "M - Medium"],
    ["L", "L - Large"],
    ["XL", "XL - Extra Large"],
    ["XXL", "XXL - Double XL"],
  ],
  SHOES: [
    ["38", "38 EU"],
    ["39", "39 EU"],
    ["40", "40 EU"],
    ["41", "41 EU"],
    ["42", "42 EU"],
    ["43", "43 EU"],
    ["44", "44 EU"],
    ["45", "45 EU"],
  ],
  COMBAT: [
    ["XS", "XS - Extra Small"],
    ["S", "S - Small"],
    ["M", "M - Medium"],
    ["L", "L - Large"],
    ["XL", "XL - Extra Large"],
    ["XXL", "XXL - Double XL"],
    ["ONE_SIZE", "ONE SIZE - Universal"],
  ],
  OUTDOOR: [
    ["XS", "XS - Extra Small"],
    ["S", "S - Small"],
    ["M", "M - Medium"],
    ["L", "L - Large"],
    ["XL", "XL - Extra Large"],
    ["XXL", "XXL - Double XL"],
    ["ONE_SIZE", "ONE SIZE - Universal"],
  ],
  RECOVERY: [
    ["ONE_SIZE", "ONE SIZE - Universal"],
    ["N/A", "N/A - Not applicable"],
  ],
  TECH: [
    ["ONE_SIZE", "ONE SIZE - Universal"],
    ["N/A", "N/A - Not applicable"],
  ],
};

const productWeightOptions = {
  NUTRITION: [
    ["250", "250 g"],
    ["500", "500 g"],
    ["1000", "1 kg (1000 g)"],
    ["2000", "2 kg (2000 g)"],
    ["2500", "2.5 kg (2500 g)"],
    ["5000", "5 kg (5000 g)"],
  ],
  EQUIPMENT: [
    ["5000", "5 kg (5000 g)"],
    ["10000", "10 kg (10000 g)"],
    ["20000", "20 kg (20000 g)"],
  ],
};

function renderSelectOptions(selector, options) {
  const html = options
    .map(([value, label], index) => {
      const selected = index === 0 ? " selected" : "";
      return `<option value="${value}"${selected}>${label}</option>`;
    })
    .join("");

  $(selector).html(html);
}

function syncProductMeasurementFields() {
  const selectedValue = $(".product-collection").val();
  const weightOptions = productWeightOptions[selectedValue];

  if (weightOptions) {
    renderSelectOptions(".product-weight", weightOptions);
    $(".product-size").prop("disabled", true);
    $(".product-weight").prop("disabled", false);
    $("#product-collection").hide();
    $("#product-volume").show();
    return;
  }

  const sizeOptions = productSizeOptions[selectedValue] || productSizeOptions.APPAREL;
  renderSelectOptions(".product-size", sizeOptions);
  $(".product-weight").prop("disabled", true);
  $(".product-size").prop("disabled", false);
  $("#product-volume").hide();
  $("#product-collection").show();
}

$(function () {
  syncProductMeasurementFields();

  $(".product-collection").on("change", syncProductMeasurementFields);

  $("#process-btn").on("click", () => {
    $(".dish-container").slideToggle(500);
    $("#process-btn").css("display", "none");
  });

  $("#cancel-btn").on("click", () => {
    $(".dish-container").slideToggle(200);
    $("#process-btn").css("display", "flex");
  });

  $(".new-product-status").on("change", async function (e) {
    const id = e.target.id;
    const productStatus = $(`#${id}.new-product-status`).val();

    try {
      const response = await axios.post(`/admin/product/${id}`, {
        productStatus: productStatus,
      });
      console.log("response: ", response);
      const result = response.data;
      if (result.data) {
        $(".new-product-status").blur();
      } else {
        alert("Product update failed!");
      }
    } catch (err) {
      console.log("Error, productStatus", err);
      alert("Product update failed!");
    }
  });
});

function validateForm() {
  const productName = $(".product-name").val(),
    productStatus = $(".product-status").val(),
    productPrice = $(".product-price").val(),
    productLeftCount = $(".product-left-count").val(),
    productCollection = $(".product-collection").val(),
    productDesc = $(".product-desc").val();

  if (
    productName === "" ||
    productStatus === "" ||
    productPrice === "" ||
    productLeftCount === "" ||
    productCollection === "" ||
    productDesc === ""
  ) {
    alert("Please insert all details!");
    return false;
  } else return true;
}

function previewFileHandler(input, order) {
  const imgClassName = input.className;

  const file = $(`.${imgClassName}`).get(0).files[0],
    fileType = file["type"],
    validImageType = ["image/jpg", "image/jpeg", "image/png"];

  if (!validImageType.includes(fileType)) {
    alert("Please insert only .jpeg, .jpg and .png!");
  } else {
    if (file) {
      const reader = new FileReader();
      reader.onload = function () {
        $(`#image-section-${order}`).attr("src", reader.result);
      };
      reader.readAsDataURL(file);
    }
  }
}
