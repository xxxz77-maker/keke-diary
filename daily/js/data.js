(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});

  function food(id, name, category, emoji, kcal, p, c, f, extra) {
    return Object.assign({
      id, name, aliases: [], category, emoji,
      kcal, p, c, f,
      allergens: [], tags: [], baseOil: 0, noOil: true,
      noCook: false, spicy: false, cilantro: false, organ: false,
      vegetarian: false, priceTier: 2, servings: ['1 份'], servingGrams: 100,
      cookware: [], cookMinutes: 0, color: '#f2c8ba'
    }, extra || {});
  }

  const foods = [
    // 主食
    food('rice', '米饭', '主食', '🍚', 116, 2.6, 25.9, 0.3, { aliases: ['白米饭'], servings: ['一小碗 100g', '一碗 150g', '一大碗 200g'], servingGrams: 150, color: '#f2dfc2' }),
    food('brown_rice', '糙米饭', '主食', '🌾', 111, 2.6, 23.0, 0.9, { aliases: ['杂粮饭'], servings: ['一小碗 100g', '一碗 150g'], servingGrams: 150, color: '#d8be96' }),
    food('oats', '燕麦片', '主食', '🥣', 377, 15.0, 66.3, 6.7, { aliases: ['燕麦'], allergens: ['小麦'], tags: ['highFiber'], servings: ['3 勺 30g', '半碗 40g'], servingGrams: 40, color: '#e8d2ad' }),
    food('whole_bread', '全麦面包', '主食', '🍞', 246, 9.0, 45.0, 2.8, { aliases: ['全麦吐司'], allergens: ['小麦'], noCook: true, servings: ['1 片 35g', '2 片 70g'], servingGrams: 35, color: '#d9ae78' }),
    food('sweet_potato', '蒸红薯', '主食', '🍠', 86, 1.6, 20.1, 0.1, { aliases: ['红薯', '地瓜'], tags: ['veg'], servings: ['半个 100g', '一个 180g'], servingGrams: 150, color: '#dd927f' }),
    food('corn', '即食玉米', '主食', '🌽', 112, 4.0, 24.0, 1.2, { aliases: ['玉米棒'], noCook: true, tags: ['veg'], servings: ['半根 100g', '一根 180g'], servingGrams: 180, color: '#f2ce65' }),
    food('potato', '土豆', '主食', '🥔', 81, 2.0, 17.8, 0.2, { aliases: ['马铃薯'], tags: ['veg'], servings: ['一个 150g'], servingGrams: 150, color: '#d9ba77' }),
    food('mantou', '馒头', '主食', '⚪', 223, 7.0, 47.0, 1.1, { aliases: ['白馒头'], allergens: ['小麦'], noCook: true, servings: ['一个 80g'], servingGrams: 80, color: '#efe6d6' }),
    food('quinoa', '藜麦饭', '主食', '🌱', 120, 4.4, 21.3, 1.9, { tags: ['highFiber'], servings: ['一碗 150g'], servingGrams: 150, color: '#dccba7' }),

    // 肉蛋奶与豆制品
    food('egg', '鸡蛋', '肉蛋奶', '🥚', 144, 13.3, 2.8, 8.8, { aliases: ['水煮蛋', '蛋'], allergens: ['鸡蛋'], tags: ['highProtein'], servings: ['一个 50g', '两个 100g'], servingGrams: 50, color: '#f4deb6' }),
    food('chicken_breast', '鸡胸肉', '肉蛋奶', '🍗', 133, 24.6, 2.5, 3.2, { aliases: ['鸡胸'], tags: ['highProtein'], servings: ['一掌 100g', '一份 150g'], servingGrams: 120, color: '#e8bc9e' }),
    food('chicken_thigh', '去皮鸡腿肉', '肉蛋奶', '🍗', 161, 20.0, 0.0, 8.5, { aliases: ['鸡腿肉'], tags: ['highProtein'], servings: ['一份 120g'], servingGrams: 120, color: '#dca583' }),
    food('lean_beef', '瘦牛肉', '肉蛋奶', '🥩', 125, 20.2, 1.2, 4.2, { aliases: ['牛肉'], tags: ['highProtein'], servings: ['一掌 100g', '一份 130g'], servingGrams: 100, color: '#cb887b' }),
    food('salmon', '三文鱼', '肉蛋奶', '🐟', 208, 20.0, 0.0, 13.0, { aliases: ['鲑鱼'], allergens: ['海鲜'], tags: ['highProtein'], servings: ['一块 120g'], servingGrams: 120, priceTier: 4, color: '#ef9f87' }),
    food('shrimp', '虾仁', '肉蛋奶', '🍤', 99, 20.1, 0.8, 1.4, { aliases: ['虾'], allergens: ['海鲜'], tags: ['highProtein'], servings: ['一份 100g'], servingGrams: 100, color: '#f1c0ad' }),
    food('tuna', '水浸金枪鱼', '肉蛋奶', '🐟', 116, 25.0, 0.0, 1.0, { aliases: ['金枪鱼'], allergens: ['海鲜'], tags: ['highProtein'], noCook: true, servings: ['一罐 100g'], servingGrams: 100, color: '#d8b7ab' }),
    food('milk', '纯牛奶', '肉蛋奶', '🥛', 54, 3.2, 4.8, 3.0, { aliases: ['牛奶'], allergens: ['牛奶'], tags: ['highProtein'], noCook: true, servings: ['一盒 250ml'], servingGrams: 250, color: '#f5eee1' }),
    food('yogurt', '无糖酸奶', '肉蛋奶', '🥛', 62, 3.5, 5.0, 3.2, { aliases: ['酸奶', '希腊酸奶'], allergens: ['牛奶'], tags: ['highProtein'], noCook: true, servings: ['一杯 150g'], servingGrams: 150, color: '#f2e9df' }),
    food('soy_milk', '无糖豆浆', '豆制品', '🥛', 31, 3.0, 1.2, 1.6, { aliases: ['豆浆'], allergens: ['大豆'], vegetarian: true, noCook: true, servings: ['一杯 300ml'], servingGrams: 300, color: '#eee1c8' }),
    food('tofu', '北豆腐', '豆制品', '🧈', 98, 12.2, 1.5, 4.8, { aliases: ['豆腐', '老豆腐'], allergens: ['大豆'], vegetarian: true, tags: ['highProtein'], servings: ['半块 150g'], servingGrams: 150, color: '#f1e5ca' }),
    food('tofu_dried', '香干', '豆制品', '🟫', 146, 16.2, 4.5, 8.0, { aliases: ['豆腐干', '五香豆干'], allergens: ['大豆'], vegetarian: true, noCook: true, tags: ['highProtein'], servings: ['一小块 80g'], servingGrams: 80, color: '#c9a27f' }),
    food('silken_tofu', '内酯豆腐', '豆制品', '🥣', 55, 5.0, 2.0, 3.0, { aliases: ['嫩豆腐'], allergens: ['大豆'], vegetarian: true, noCook: true, servings: ['一盒 200g'], servingGrams: 200, color: '#f4ebd8' }),
    food('chickpea', '熟鹰嘴豆', '豆制品', '🫘', 164, 8.9, 27.4, 2.6, { aliases: ['鹰嘴豆'], vegetarian: true, tags: ['highFiber'], noCook: true, servings: ['半碗 100g'], servingGrams: 100, color: '#dcbe86' }),
    food('edamame', '毛豆仁', '豆制品', '🫛', 131, 13.1, 10.5, 5.0, { aliases: ['毛豆'], allergens: ['大豆'], vegetarian: true, tags: ['highProtein'], noCook: true, servings: ['一小碗 80g'], servingGrams: 80, color: '#a9c68e' }),

    // 蔬菜
    food('broccoli', '西兰花', '蔬菜', '🥦', 36, 4.1, 4.3, 0.6, { tags: ['veg'], vegetarian: true, servings: ['一碗 150g'], servingGrams: 150, color: '#93b97c' }),
    food('spinach', '菠菜', '蔬菜', '🥬', 28, 2.6, 4.5, 0.3, { tags: ['veg'], vegetarian: true, servings: ['一盘 150g'], servingGrams: 150, color: '#7fad70' }),
    food('tomato', '番茄', '蔬菜', '🍅', 15, 0.9, 3.3, 0.2, { aliases: ['西红柿'], tags: ['veg'], vegetarian: true, servings: ['一个 150g'], servingGrams: 150, color: '#e58a79' }),
    food('cucumber', '黄瓜', '蔬菜', '🥒', 16, 0.8, 2.9, 0.2, { tags: ['veg'], vegetarian: true, noCook: true, servings: ['一根 150g'], servingGrams: 150, color: '#a8c78e' }),
    food('lettuce', '生菜', '蔬菜', '🥬', 16, 1.4, 2.1, 0.4, { tags: ['veg'], vegetarian: true, noCook: true, servings: ['一碗 100g'], servingGrams: 100, color: '#a9ca82' }),
    food('bokchoy', '小白菜', '蔬菜', '🥬', 17, 1.5, 2.7, 0.3, { aliases: ['青菜', '上海青'], tags: ['veg'], vegetarian: true, servings: ['一盘 150g'], servingGrams: 150, color: '#88b27a' }),
    food('bell_pepper', '彩椒', '蔬菜', '🫑', 26, 1.0, 6.0, 0.2, { aliases: ['甜椒'], tags: ['veg'], vegetarian: true, servings: ['一个 120g'], servingGrams: 120, color: '#e8a16f' }),
    food('mushroom', '香菇', '蔬菜', '🍄', 26, 2.2, 5.2, 0.3, { tags: ['veg'], vegetarian: true, servings: ['一份 100g'], servingGrams: 100, color: '#b69a83' }),
    food('cherry_tomato', '圣女果', '蔬菜', '🍅', 25, 0.9, 5.8, 0.2, { aliases: ['小番茄'], tags: ['veg'], vegetarian: true, noCook: true, servings: ['一小盒 120g'], servingGrams: 120, color: '#ea7e6c' }),
    food('seaweed', '即食海带丝', '蔬菜', '🌿', 35, 1.3, 5.0, 1.0, { aliases: ['海带'], tags: ['veg'], vegetarian: true, noCook: true, servings: ['一包 80g'], servingGrams: 80, color: '#6f9b78' }),

    // 水果
    food('apple', '苹果', '水果', '🍎', 53, 0.4, 13.7, 0.2, { tags: ['fruit', 'veg'], vegetarian: true, noCook: true, servings: ['一个 180g'], servingGrams: 180, color: '#dc8c81' }),
    food('banana', '香蕉', '水果', '🍌', 93, 1.4, 22.0, 0.2, { tags: ['fruit', 'veg'], vegetarian: true, noCook: true, servings: ['一根 120g'], servingGrams: 120, color: '#ebcf7c' }),
    food('blueberry', '蓝莓', '水果', '🫐', 57, 0.7, 14.5, 0.3, { tags: ['fruit', 'veg'], vegetarian: true, noCook: true, servings: ['一小盒 100g'], servingGrams: 100, color: '#8990ba' }),
    food('orange', '橙子', '水果', '🍊', 48, 0.8, 11.1, 0.2, { tags: ['fruit', 'veg'], vegetarian: true, noCook: true, servings: ['一个 180g'], servingGrams: 180, color: '#e9ad68' }),

    // 家常菜（每100g数据不含烹饪油，基准用油单独存储）
    food('tomato_egg', '番茄炒蛋', '家常菜', '🍳', 86, 4.4, 4.2, 5.8, { aliases: ['西红柿炒鸡蛋'], allergens: ['鸡蛋'], baseOil: 10, noOil: false, tags: ['veg'], cookMinutes: 12, cookware: ['炒锅'], servings: ['半盘 150g', '一盘 250g'], servingGrams: 200, color: '#e9a186' }),
    food('stir_fry_greens', '清炒时蔬', '家常菜', '🥬', 42, 2.0, 3.6, 2.1, { aliases: ['炒青菜'], baseOil: 10, noOil: false, tags: ['veg'], vegetarian: true, cookMinutes: 8, cookware: ['炒锅'], servings: ['一盘 200g'], servingGrams: 200, color: '#9eb985' }),
    food('kungpao_chicken', '宫保鸡丁', '家常菜', '🍗', 168, 13.0, 8.5, 9.2, { aliases: ['宫爆鸡丁'], allergens: ['花生', '坚果', '大豆', '小麦'], baseOil: 12, noOil: false, spicy: true, tags: ['highProtein'], cookMinutes: 18, cookware: ['炒锅'], servings: ['一份 250g'], servingGrams: 220, color: '#c98068' }),
    food('mapo_tofu', '麻婆豆腐', '家常菜', '🌶️', 128, 8.0, 6.0, 8.2, { aliases: ['麻辣豆腐'], allergens: ['大豆'], baseOil: 12, noOil: false, spicy: true, cookMinutes: 15, cookware: ['炒锅'], servings: ['一份 250g'], servingGrams: 220, color: '#cf806c' }),
    food('braised_pork', '红烧肉', '家常菜', '🥩', 330, 12.0, 6.0, 29.0, { aliases: ['五花肉'], allergens: ['大豆'], baseOil: 12, noOil: false, cookMinutes: 50, cookware: ['炖锅'], servings: ['小份 120g'], servingGrams: 120, color: '#a96e60' }),
    food('steamed_fish', '清蒸鱼', '家常菜', '🐟', 112, 18.0, 1.0, 4.2, { aliases: ['清蒸鲈鱼'], allergens: ['海鲜'], baseOil: 5, noOil: false, tags: ['highProtein'], cookMinutes: 18, cookware: ['蒸锅'], servings: ['一份 200g'], servingGrams: 200, color: '#d4b7a9' }),
    food('hot_sour_potato', '酸辣土豆丝', '家常菜', '🥔', 92, 1.8, 14.5, 3.2, { aliases: ['土豆丝'], baseOil: 8, noOil: false, spicy: true, servings: ['一盘 200g'], servingGrams: 200, color: '#dfbd78' }),
    food('mushroom_chicken', '香菇滑鸡', '家常菜', '🍄', 132, 14.5, 5.0, 6.2, { aliases: ['香菇鸡肉'], allergens: ['大豆'], baseOil: 8, noOil: false, tags: ['highProtein'], cookMinutes: 20, cookware: ['炒锅', '蒸锅'], servings: ['一份 220g'], servingGrams: 220, color: '#b89377' }),
    food('tomato_beef', '番茄炖牛腩', '家常菜', '🍲', 148, 13.0, 5.5, 8.0, { aliases: ['番茄牛肉'], baseOil: 6, noOil: false, tags: ['highProtein'], cookMinutes: 40, cookware: ['炖锅'], servings: ['一份 250g'], servingGrams: 240, color: '#d58e77' }),
    food('coriander_beef', '香菜拌牛肉', '家常菜', '🥗', 126, 17.5, 2.0, 5.2, { aliases: ['凉拌牛肉'], allergens: ['大豆'], cilantro: true, tags: ['highProtein'], noCook: true, servings: ['一份 180g'], servingGrams: 180, color: '#ba8b74' }),

    // 便利店与外卖
    food('ready_chicken', '即食鸡胸肉', '便利店', '🍗', 126, 23.5, 3.0, 2.5, { aliases: ['鸡胸肉即食'], allergens: ['大豆'], tags: ['highProtein', 'noCook'], noCook: true, servings: ['一袋 100g'], servingGrams: 100, priceTier: 2, color: '#e3b392' }),
    food('onigiri', '三文鱼饭团', '便利店', '🍙', 171, 4.2, 31.0, 3.2, { aliases: ['饭团'], allergens: ['海鲜', '大豆'], noCook: true, servings: ['一个 110g'], servingGrams: 110, color: '#e8d8bd' }),
    food('tea_egg', '茶叶蛋', '便利店', '🥚', 151, 12.5, 2.5, 10.0, { aliases: ['卤蛋'], allergens: ['鸡蛋', '大豆'], tags: ['highProtein'], noCook: true, servings: ['一个 50g'], servingGrams: 50, color: '#d4aa86' }),
    food('instant_congee', '即食鸡丝粥', '便利店', '🥣', 68, 4.2, 10.0, 1.3, { aliases: ['鸡丝粥'], allergens: ['大豆'], noCook: true, servings: ['一杯 300g'], servingGrams: 300, color: '#eee2cb' }),
    food('milk_tea', '珍珠奶茶', '奶茶', '🧋', 92, 1.2, 14.0, 3.5, { aliases: ['奶茶'], allergens: ['牛奶'], tags: ['sweet'], servings: ['中杯 500ml', '大杯 700ml'], servingGrams: 500, color: '#cda98c', estimated: true }),
    food('sugar_free_tea', '无糖茶', '饮品', '🍵', 0, 0, 0, 0, { aliases: ['乌龙茶', '绿茶'], noCook: true, vegetarian: true, servings: ['一瓶 500ml'], servingGrams: 500, color: '#a8c5a0' }),

    // 其他常用食材
    food('olive_oil', '食用油', '零食', '🫗', 899, 0, 0, 99.9, { aliases: ['植物油', '橄榄油'], baseOil: 0, noOil: true, servings: ['1 瓷勺 10g'], servingGrams: 10, color: '#e8ce7e' }),
    food('almonds', '原味巴旦木', '零食', '🌰', 579, 21.2, 21.6, 49.9, { aliases: ['杏仁', '坚果'], allergens: ['坚果'], vegetarian: true, noCook: true, servings: ['一小把 15g'], servingGrams: 15, color: '#c69c76' }),
    food('peanut', '花生', '零食', '🥜', 567, 25.8, 16.1, 49.2, { aliases: ['花生米'], allergens: ['花生'], vegetarian: true, noCook: true, servings: ['一小把 15g'], servingGrams: 15, color: '#d1a279' }),
    food('seaweed_soup', '紫菜蛋花汤', '家常菜', '🍲', 32, 2.2, 2.2, 1.6, { aliases: ['紫菜汤'], allergens: ['鸡蛋'], baseOil: 2, noOil: false, servings: ['一碗 250g'], servingGrams: 250, color: '#a4a782' })
  ];

  const mealMeta = {
    breakfast: { key: 'breakfast', label: '早餐', icon: '🌅', time: '07:30', defaultShare: 0.25 },
    lunch: { key: 'lunch', label: '午餐', icon: '☀️', time: '12:00', defaultShare: 0.35 },
    snack: { key: 'snack', label: '加餐', icon: '🍎', time: '15:30', defaultShare: 0.10 },
    dinner: { key: 'dinner', label: '晚餐', icon: '🌙', time: '18:30', defaultShare: 0.30 }
  };

  const recipes = [
    {
      id: 'r_tomato_egg_rice', name: '番茄滑蛋糙米饭', emoji: '🍅', color: '#f0b49e', time: 22,
      desc: '酸甜番茄配嫩滑鸡蛋，一碗里有主食也有蛋白质。', tastes: ['咸鲜', '清淡'], tags: ['家常', '一碗餐'],
      costTier: 2, cookware: ['炒锅', '电饭煲'], noCook: false, vegetarian: false, ovoLacto: true,
      allergens: ['鸡蛋'], restrictions: [], ingredients: [
        { foodId: 'brown_rice', grams: 150 }, { foodId: 'tomato', grams: 180 }, { foodId: 'egg', grams: 100 }
      ], oil: 8, steps: ['糙米饭提前煮熟盛出。', '番茄切块，小火炒软出汁。', '倒入蛋液轻推至凝固，和番茄拌匀。', '盖在糙米饭上，按口味少盐调味。']
    },
    {
      id: 'r_chicken_quinoa', name: '香煎鸡胸谷物碗', emoji: '🥗', color: '#b8c99a', time: 20,
      desc: '鸡胸肉、谷物和两色蔬菜，适合想补一点蛋白质的一餐。', tastes: ['清淡', '咸鲜'], tags: ['高蛋白', '食材多样'],
      costTier: 3, cookware: ['平底锅'], noCook: false, vegetarian: false, ovoLacto: false,
      allergens: [], restrictions: [], ingredients: [
        { foodId: 'chicken_breast', grams: 130 }, { foodId: 'quinoa', grams: 140 }, { foodId: 'broccoli', grams: 120 }, { foodId: 'cherry_tomato', grams: 80 }
      ], oil: 6, steps: ['鸡胸肉切片，用少量盐和黑胡椒抓匀。', '平底锅刷油，中火煎至两面熟透。', '西兰花焯熟，与藜麦饭、圣女果装碗。', '放上鸡胸肉，按喜好加一点柠檬汁。']
    },
    {
      id: 'r_tofu_greens', name: '豆腐青菜菌菇饭', emoji: '🥬', color: '#acc39a', time: 18,
      desc: '豆腐和菌菇带来饱足感，清爽不费厨房。', tastes: ['清淡', '咸鲜'], tags: ['素食', '一锅餐'],
      costTier: 1, cookware: ['炒锅'], noCook: false, vegetarian: true, ovoLacto: true,
      allergens: ['大豆'], restrictions: [], ingredients: [
        { foodId: 'tofu', grams: 150 }, { foodId: 'mushroom', grams: 100 }, { foodId: 'bokchoy', grams: 150 }, { foodId: 'rice', grams: 140 }
      ], oil: 5, steps: ['豆腐切小块，香菇切片，小白菜洗净。', '锅中少油，先煸香香菇，再放豆腐轻轻翻动。', '加入小白菜炒软，少量生抽调味。', '配米饭装盘。']
    },
    {
      id: 'r_beef_pepper', name: '牛肉彩椒盖饭', emoji: '🥩', color: '#d99a86', time: 20,
      desc: '瘦牛肉配彩椒，咸鲜下饭，主食量看得见。', tastes: ['咸鲜'], tags: ['高蛋白', '快手'],
      costTier: 3, cookware: ['炒锅'], noCook: false, vegetarian: false, ovoLacto: false,
      allergens: ['大豆'], restrictions: [], ingredients: [
        { foodId: 'lean_beef', grams: 120 }, { foodId: 'bell_pepper', grams: 120 }, { foodId: 'rice', grams: 150 }, { foodId: 'broccoli', grams: 80 }
      ], oil: 8, steps: ['牛肉切薄片，用少量生抽抓匀。', '彩椒切块，西兰花焯熟备用。', '热锅少油，下牛肉快速滑熟，再放彩椒翻炒。', '米饭铺底，盖上牛肉彩椒与西兰花。']
    },
    {
      id: 'r_salmon_tray', name: '三文鱼蔬菜烤盘', emoji: '🐟', color: '#efad94', time: 30,
      desc: '一盘烤熟，少看火；三文鱼和蔬菜一起出炉。', tastes: ['清淡', '咸鲜'], tags: ['烤箱', '高蛋白'],
      costTier: 4, cookware: ['烤箱'], noCook: false, vegetarian: false, ovoLacto: false,
      allergens: ['海鲜'], restrictions: [], ingredients: [
        { foodId: 'salmon', grams: 110 }, { foodId: 'potato', grams: 150 }, { foodId: 'broccoli', grams: 120 }, { foodId: 'bell_pepper', grams: 80 }
      ], oil: 8, steps: ['土豆切小块，先微波或蒸至半熟。', '三文鱼和蔬菜铺在烤盘上，刷一半油。', '200℃ 烤约 15 分钟，中途补刷剩余油。', '出炉后用黑胡椒和少量盐调味。']
    },
    {
      id: 'r_shrimp_egg', name: '虾仁玉米蒸蛋', emoji: '🍤', color: '#f0d5a9', time: 18,
      desc: '口感软嫩的一份蒸菜，搭配主食也很合适。', tastes: ['清淡', '咸鲜'], tags: ['蒸菜', '高蛋白'],
      costTier: 3, cookware: ['蒸锅'], noCook: false, vegetarian: false, ovoLacto: true,
      allergens: ['海鲜', '鸡蛋'], restrictions: [], ingredients: [
        { foodId: 'shrimp', grams: 90 }, { foodId: 'egg', grams: 100 }, { foodId: 'corn', grams: 100 }, { foodId: 'bokchoy', grams: 100 }
      ], oil: 3, steps: ['鸡蛋打散，加入约 1.5 倍温水搅匀过筛。', '虾仁和玉米铺入碗中，倒入蛋液。', '水开后中小火蒸 10 至 12 分钟。', '出锅淋少量油和生抽。']
    },
    {
      id: 'r_chickpea_bowl', name: '鹰嘴豆能量碗', emoji: '🫘', color: '#e2c58e', time: 12,
      desc: '谷物、豆类和蔬菜组合，适合不想开火的中午。', tastes: ['清淡', '喜酸'], tags: ['免开火', '素食'],
      costTier: 2, cookware: [], noCook: true, vegetarian: true, ovoLacto: true,
      allergens: [], restrictions: ['不吃香菜'], ingredients: [
        { foodId: 'chickpea', grams: 100 }, { foodId: 'brown_rice', grams: 130 }, { foodId: 'cucumber', grams: 100 }, { foodId: 'cherry_tomato', grams: 100 }, { foodId: 'edamame', grams: 60 }
      ], oil: 5, steps: ['即食糙米饭加热或放至常温。', '鹰嘴豆、毛豆仁沥干，黄瓜切丁。', '所有食材装碗，圣女果对半切。', '淋少量橄榄油和果醋拌匀。']
    },
    {
      id: 'r_tuna_wrap', name: '金枪鱼全麦卷', emoji: '🌯', color: '#d9b787', time: 8,
      desc: '不用开火，卷一卷就能带走。', tastes: ['清淡', '咸鲜'], tags: ['免开火', '快手'],
      costTier: 2, cookware: [], noCook: true, vegetarian: false, ovoLacto: false,
      allergens: ['海鲜', '小麦'], restrictions: [], ingredients: [
        { foodId: 'whole_bread', grams: 70 }, { foodId: 'tuna', grams: 80 }, { foodId: 'lettuce', grams: 60 }, { foodId: 'cucumber', grams: 80 }, { foodId: 'corn', grams: 60 }
      ], oil: 3, steps: ['全麦面包略微压实，铺上生菜。', '金枪鱼沥水后与玉米拌匀。', '铺上黄瓜条，淋少量油，卷紧对半切开。']
    },
    {
      id: 'r_store_combo', name: '便利店轻食组合', emoji: '🍱', color: '#c4c998', time: 5,
      desc: '不需要厨房的便利店组合，赶时间也能好好吃一餐。', tastes: ['清淡', '咸鲜'], tags: ['免开火', '便利店'],
      costTier: 2, cookware: [], noCook: true, vegetarian: false, ovoLacto: false,
      allergens: ['大豆', '小麦'], restrictions: [], ingredients: [
        { foodId: 'ready_chicken', grams: 100 }, { foodId: 'corn', grams: 150 }, { foodId: 'whole_bread', grams: 35 }, { foodId: 'cherry_tomato', grams: 100 }
      ], oil: 0, steps: ['挑选配料表清晰的即食鸡胸肉。', '搭配即食玉米和全麦面包。', '加一盒圣女果或黄瓜，饮料选无糖茶。']
    },
    {
      id: 'r_apple_yogurt', name: '苹果酸奶燕麦杯', emoji: '🥣', color: '#efd7b7', time: 6,
      desc: '早餐或加餐都方便，前一晚也能准备。', tastes: ['喜甜', '清淡'], tags: ['免开火', '早餐'],
      costTier: 2, cookware: [], noCook: true, vegetarian: false, ovoLacto: true,
      allergens: ['牛奶', '小麦'], restrictions: [], ingredients: [
        { foodId: 'yogurt', grams: 150 }, { foodId: 'oats', grams: 35 }, { foodId: 'apple', grams: 120 }, { foodId: 'almonds', grams: 10 }
      ], oil: 0, steps: ['苹果洗净切小丁。', '酸奶铺底，加入燕麦片拌匀。', '铺上苹果丁和巴旦木碎，冷藏或直接食用。']
    },
    {
      id: 'r_spinach_tofu_rice', name: '菠菜豆腐饭', emoji: '🍲', color: '#a7bd8e', time: 18,
      desc: '家常食材的一碗餐，口味清淡，蔬菜量充足。', tastes: ['清淡'], tags: ['家常', '素食'],
      costTier: 1, cookware: ['炒锅'], noCook: false, vegetarian: true, ovoLacto: true,
      allergens: ['大豆'], restrictions: [], ingredients: [
        { foodId: 'silken_tofu', grams: 180 }, { foodId: 'spinach', grams: 150 }, { foodId: 'rice', grams: 140 }, { foodId: 'mushroom', grams: 60 }
      ], oil: 6, steps: ['菠菜焯水后切段，香菇切片。', '锅中少油炒香香菇，加入内酯豆腐轻推。', '放入菠菜，少量盐调味。', '搭配米饭盛出。']
    },
    {
      id: 'r_spicy_chicken', name: '酸辣鸡丝土豆饭', emoji: '🌶️', color: '#df947a', time: 20,
      desc: '酸辣开胃，鸡丝补充蛋白质，土豆丝当一部分主食。', tastes: ['喜辣', '喜酸'], tags: ['家常', '高蛋白'],
      costTier: 2, cookware: ['炒锅'], noCook: false, vegetarian: false, ovoLacto: false,
      allergens: ['大豆'], restrictions: ['不吃辣'], spicy: true, ingredients: [
        { foodId: 'chicken_breast', grams: 100 }, { foodId: 'potato', grams: 160 }, { foodId: 'bell_pepper', grams: 60 }, { foodId: 'rice', grams: 80 }
      ], oil: 8, steps: ['鸡胸肉煮熟撕丝，土豆切细丝泡水。', '热锅少油，放土豆丝和彩椒丝快炒。', '加入鸡丝、少量醋和生抽翻匀。', '搭配小半碗米饭。']
    }
  ];

  const clothes = [
    { id: 'c1', name: '燕麦色针织开衫', emoji: '🧥', color: '#d7b99d', category: '外套', occasion: ['通勤', '约会'], warmth: '微凉', favorite: true },
    { id: 'c2', name: '奶油白衬衫', emoji: '👔', color: '#f3ebdd', category: '上衣', occasion: ['通勤', '休闲'], warmth: '四季', favorite: true },
    { id: 'c3', name: '雾粉直筒裙', emoji: '👗', color: '#dcb0aa', category: '下装', occasion: ['约会', '休闲'], warmth: '春夏', favorite: true },
    { id: 'c4', name: '浅蓝牛仔裤', emoji: '👖', color: '#9bb2c7', category: '下装', occasion: ['通勤', '休闲', '出行'], warmth: '四季', favorite: true },
    { id: 'c5', name: '鼠尾草绿卫衣', emoji: '🧶', color: '#a9b797', category: '上衣', occasion: ['休闲', '出行'], warmth: '微凉', favorite: false },
    { id: 'c6', name: '米色风衣', emoji: '🧥', color: '#c8ae88', category: '外套', occasion: ['通勤', '出行'], warmth: '微凉', favorite: true },
    { id: 'c7', name: '帆布托特包', emoji: '👜', color: '#e0d0b8', category: '配饰', occasion: ['通勤', '出行', '休闲'], warmth: '四季', favorite: true },
    { id: 'c8', name: '白色软底鞋', emoji: '👟', color: '#ece7df', category: '鞋履', occasion: ['通勤', '休闲', '出行'], warmth: '四季', favorite: true }
  ];

  const rooms = [
    { id: 'sunroom', name: '晨光小窗', icon: '🪟', need: 0, desc: '第一间小屋，已经住得很舒服啦。', position: '0% 18%' },
    { id: 'bakery', name: '早餐角', icon: '🥐', need: 8, desc: '有一张小圆桌，早上会飘来面包香。', position: '35% 18%' },
    { id: 'garden', name: '薄荷阳台', icon: '🪴', need: 16, desc: '种了几盆薄荷，风一吹就晃呀晃。', position: '68% 18%' },
    { id: 'studio', name: '贴纸工作台', icon: '✂️', need: 28, desc: '摆满纸胶带和贴纸的小工作台。', position: '100% 18%' }
  ];

  const takeoutOptions = {
    lunch: [
      { id: 'to_malatang', name: '麻辣烫', kind: '外卖', proteinRange: [24, 34], kcalRange: [480, 620], tip: '少油汤底，多选豆制品与绿叶菜，主食选半份红薯粉', allergens: ['大豆'], restrictions: ['不吃辣'], spicy: true },
      { id: 'to_wrap', name: '全麦卷饼', kind: '外卖', proteinRange: [20, 28], kcalRange: [400, 520], tip: '酱汁分装，加一份鸡肉或鸡蛋，配无糖茶', allergens: ['小麦', '鸡蛋'], restrictions: [], spicy: false },
      { id: 'to_rice_bowl', name: '盖饭', kind: '外卖', proteinRange: [22, 32], kcalRange: [480, 640], tip: '米饭减半，加一份青菜，酱汁另放', allergens: ['大豆'], restrictions: [], spicy: false },
      { id: 'to_light', name: '轻食鸡胸碗', kind: '外卖', proteinRange: [26, 36], kcalRange: [420, 560], tip: '酱汁分装，加一份鸡蛋，主食选谷物', allergens: ['鸡蛋'], restrictions: [], spicy: false }
    ],
    dinner: [
      { id: 'to_noodle', name: '清汤米线', kind: '外卖', proteinRange: [20, 28], kcalRange: [430, 560], tip: '选清汤，加一份牛肉或豆腐，少喝汤', allergens: ['大豆'], restrictions: [], spicy: false },
      { id: 'to_store', name: '便利店组合', kind: '便利店', proteinRange: [22, 30], kcalRange: [420, 540], tip: '饭团 + 即食鸡胸肉 + 无糖茶，再配一份蔬菜', allergens: ['海鲜', '大豆'], restrictions: [], spicy: false },
      { id: 'to_congee', name: '粥铺套餐', kind: '外卖', proteinRange: [16, 24], kcalRange: [350, 480], tip: '选杂粮粥，配鸡蛋和一份时蔬，咸菜少量', allergens: ['鸡蛋'], restrictions: [], spicy: false },
      { id: 'to_oden', name: '便利店关东煮', kind: '便利店', proteinRange: [18, 26], kcalRange: [320, 450], tip: '选萝卜、海带、豆腐和鸡蛋，少选丸子', allergens: ['鸡蛋', '大豆', '海鲜'], restrictions: [], spicy: false }
    ]
  };

  const reviewTemplates = {
    fullMeals: [
      { summary: '今天三餐都贴好了，手账满满当当。', discovery: '早餐和午餐都留下了记录，晚餐也有好好安排，全天的饮食节奏比较完整。', advice: '明天可以照着今天的节奏来，不用算得太紧，觉得舒服就很好。' },
      { summary: '今天的贴纸排得整整齐齐，壳壳都看见啦。', discovery: '三餐都有记录，食材里有主食也有蔬菜，整体搭配有自己的节奏。', advice: '明天可以试着在午餐加一份蛋白质，其他照旧就好。' }
    ],
    twoMeals: [
      { summary: '今天留下了两枚贴纸，壳壳已经看到你的午餐和晚餐。', discovery: '暂时还看不出早餐的习惯，晚餐的蔬菜量比午餐少一些，可以多留意。', advice: '明天如果方便，早餐加一杯牛奶或一个鸡蛋，不用改变其他餐。' },
      { summary: '今天也有认真照顾自己，两餐都留下了小贴纸。', discovery: '记录里午餐和晚餐都有出现，早餐的空位还在，暂时看不出更细的规律。', advice: '明天可以先准备一份不用开火的早餐，比如牛奶配全麦面包。' }
    ],
    over: [
      { summary: '今天吃得饱饱的，身体会记得这份满足。', discovery: '晚餐的记录比早午餐更丰盛，晚上还有一次加餐，今天的节奏比较集中在后半段。', advice: '明天照常吃三餐，下午加一份水果，看看能不能把加餐提前一点。' },
      { summary: '今天的食物贴纸很热闹，壳壳陪你慢慢消化。', discovery: '从记录看，今天的加餐和晚餐靠得比较近，白天前半段相对简单一些。', advice: '明天先把午餐吃踏实，晚餐按饿不饿来准备就好。' }
    ],
    noMeals: [
      { summary: '今天还没有食物贴纸，壳壳先记下你喝的水和动过的那些时刻。', discovery: '饮食方面暂时没有足够记录，看不出规律。', advice: '睡前如果方便，贴一张今天吃过的任意一餐，哪怕只是一杯牛奶。' },
      { summary: '今天的手账里还没有餐食贴纸，空白的角落也给你留着。', discovery: '目前只有饮水与活动记录，饮食信息不足，壳壳先不猜。', advice: '明天想起哪一餐，就随手贴一张，不需要把每一口都记全。' }
    ],
    oneMeal: [
      { summary: '今天留下了一枚贴纸，壳壳知道你有好好吃一餐。', discovery: '暂时只有一餐的记录，还看不出全天饮食节奏，其他餐次先留白。', advice: '明天如果方便，再多贴一餐就很好，一杯牛奶或一个水果也算。' },
      { summary: '今天有一枚贴纸安静地待在日历里，壳壳看到啦。', discovery: '目前记录还不够完整，无法判断餐次分布，先不急着下结论。', advice: '明天可以选一个最不容易忘记的餐次，继续贴上一枚。' }
    ],
    easyFull: [
      { summary: '今天三餐都贴好了，手账满满当当。', discovery: '早餐和午餐都有主食和蛋白质，晚餐的蔬菜种类比较多，节奏很稳。', advice: '明天可以照着今天的节奏来，不用算数字，觉得舒服就好。' },
      { summary: '今天的贴纸把日历装点得很充实。', discovery: '三餐都有记录，蔬菜和主食都有出现，整体是一份很安稳的日常。', advice: '明天继续留意饿和饱的感觉，按自己的节奏吃就好。' }
    ]
  };

  KD.DATA = { foods, mealMeta, recipes, clothes, rooms, takeoutOptions, reviewTemplates };
})();
