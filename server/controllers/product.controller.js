import Product from "../models/product.model.js"

export const create = async (req, res) => {
  console.log(req.body);
  try {
    await Product.create(req.body).then(product => {
      res.send(product);
    });
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}
// 
export const fillTypeBrand = async (req, res) => {
  const type = req.params.type;
  const brand = req.params.brand;
  try {
    await Product.find({ type: type, brand: brand }).then(product => {
      res.send({
        product
      });
    });
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}

export const getAll = async (req, res) => {
  // console.log(req.body);
  const skip = req.query.skip;
  const limit = req.query.limit;
  const type = req.query.type;
  const page = (skip / limit) + 1
  const price = req.query.price;
  let checkSort;
  let product;
  let totalProduct;
  if (price !== '') {
    if (price === 'low') {
      checkSort = 1;
    }
    else {
      checkSort = -1;
    }
  }
  else {
    checkSort = null;
  }
  console.log(checkSort);
  try {
    if (type !== '') {
      console.log('case 1');
      totalProduct = await Product.find({ type: type });
      if(checkSort === null) {
        product =  await Product.find({type: type}).skip(skip).limit(limit);
      }
      else {
        product = await Product.find({type: type}).skip(skip).limit(limit).sort({price: Number(checkSort)});
      }
      setTimeout(() => {
        res.send({
          product: product,
          skip: Number(skip),
          limit: Number(limit),
          length: totalProduct.length,
          page: page,
          totalProduct: totalProduct.length,
          totalPages: Math.ceil(totalProduct.length / limit),
          type: type,
        });
      }, 300);
    }
    else {
      console.log('case 2');
      totalProduct = await Product.find({});
      if(checkSort === null) {
        product =  await Product.find({}).skip(skip).limit(limit);
      }
      else {
        product = await Product.find({}).skip(skip).limit(limit).sort({price: Number(checkSort)});
      }
      setTimeout(() => {
        res.send({
          product: product,
          skip: Number(skip),
          limit: Number(limit),
          length: totalProduct.length,
          page: page,
          totalProduct: totalProduct.length,
          totalPages: Math.ceil(totalProduct.length / limit),
          type: type,
        });
      }, 300);
    }
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}

export const updateOne = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, req.body).then(product => {
      res.send("updated");
    })

  } catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
};

export const deleteOne = async (req, res) => {
  try {
    Product.findByIdAndDelete(req.params.id).then(product => {
      res.send("deleted");
    })
  } catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
};
export const getOne = async (req, res) => {
  try {
    Product.findById(req.params.id).then(product => {
      res.send(product);
      
    })
  }
  catch (err) {
    console.log(err);
  }

};

// Fill
export const fillDiscount = async (req, res) => {
  console.log(req.body);
  try {
    const percent = await Product.find({}, { discount: 1, _id: 0 });
    await Product.find({ discount: '5', publish: '1' }, { name: 1, img: 1, price: 1, discount: 1, quantity: 1, publish: 1 }).then(product => {
      setTimeout(() => {
        res.send({ product, percent: percent });
      }, 300)
    });
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}

export const filtersName = async (req, res) => {
  const name = String(req.query.name || "").trim();
  const skipValue = Number.parseInt(req.query.skip, 10);
  const limitValue = Number.parseInt(req.query.limit, 10);
  const skip = Number.isInteger(skipValue) && skipValue >= 0 ? skipValue : 0;
  const limit = Number.isInteger(limitValue) && limitValue > 0
    ? Math.min(limitValue, 100)
    : 15;

  if (!name) {
    return res.status(400).json({ msg: "A product name is required." });
  }

  try {
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const filter = { name: { $regex: escapedName, $options: "i" } };
    const [result, totalProduct] = await Promise.all([
      Product.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    return res.send({
      product: result,
      result,
      skip,
      limit,
      length: totalProduct,
      page: Math.floor(skip / limit) + 1,
      totalProduct,
      totalPages: Math.ceil(totalProduct / limit),
      name,
    });
  } catch (err) {
    console.error("Product name search failed:", err.message);
    return res.status(500).json({ msg: "Unable to search products." });
  }
};

const checkValidParams = (req) => {
  let params = {};
  if(req.query.type) params.type = req.query.type;
  if(req.query.brand) params.brand = req.query.brand;
  if(req.query.fromPrice && req.query.toPrice) {
    params.price = {
      $gte: Number(req.query.fromPrice),
      $lte: Number(req.query.toPrice)
    }
  }
  if(req.query.ram) params["information.ram"] = { $regex: new RegExp(req.query.ram, "i") };
  if(req.query.screen) params["information.screen"] = {$regex: new RegExp(req.query.screen, "i")};
  console.log(params);
  return params;
}

export const filtersProductDetail = async (req, res) => {
  console.log("--- Filters Product Detail ---");
  let paramsProductDetail = checkValidParams(req);
  try {
      await Product.find(paramsProductDetail).then(products => {
      res.send({products: products});
    })
  }
  catch (err) {
    res.status(500).json({ msg: "Internal server error!!!" });
  }
}