// Mock fixtures for YouTube: a real Short (youtube.com/shorts/LKh_RvxtwV8),
// with treg's detail and transcript answers recorded on 2026-12-20. Only the
// model answers below are written by hand, in the shape DeepSeek returns.
export const YT_DETAIL = {
  "output": {
    "video_id": "LKh_RvxtwV8",
    "title": "This Spicy Garlic Butter  Sauce Takes 60 Seconds and Tastes Delicious  #recipe #hack",
    "channel": "Baby! We Eatz Kitchen",
    "description": "Learn how to make a delicious spicy garlic butter sauce in just 60 seconds with this easy recipe. This garlic butter sauce is perfect for garlic bread, steak, and other dishes that require a rich and flavorful compound butter. The best part is that it can be prepared in 1 minute, making it a great kitchen hack for those looking for a quick recipe. By combining melted butter with garlic and other spices, you can create a homemade butter that elevates any meal. This butter garlic sauce is a game-changer for anyone who loves cooking and wants to add a delicious twist to their favorite recipes. With this simple sauce recipe, you can take your cooking to the next level and impress your friends and family with your culinary skills. The spicy kick in this sauce adds an extra layer of flavor that will leave everyone wanting more. So, if you're looking for a tasty and easy-to-make sauce, look no further than this spicy garlic butter sauce recipe.",
    "duration_seconds": 53,
    "published": "2026-05-06T20:55:00-07:00"
  },
  "raw": {
    "rows": [
      {
        "title": "This Spicy Garlic Butter  Sauce Takes 60 Seconds and Tastes Delicious  #recipe #hack",
        "keywords": "1 minute, 60 second, butter garlic, butter sauce, compound butter, cooking hack, delicious butter, dipping sauce, garlic bread, garlic butter, homemade butter, kitchen hack, melted butter, quick recipe, sauce recipe, simple sauce, steak butter",
        "likes": 79
      }
    ]
  },
  "_treg": {
    "served_by": "crawl4ai.youtube.video.detail",
    "charged_micro": 990
  }
}

export const YT_TRANSCRIPT = {
  "output": {
    "found": true,
    "data": {
      "language": "en",
      "transcript": "Let's make some boiled eggs with spicy garlic butter sauce. First thing we're going to do is add our butter. Next I'm going to add some minced garlic. Going to add a tablespoon of spicy chili garlic sauce. Adding some smoked paprika garlic parsley seasoning cayenne pepper.\nYou can add honey that is your choice.\nSqueeze some lemon juice. Make sure you take out the seeds. We're bringing everything to a simmer. That sauce looks so delicious. I'm going to go ahead and add it to my boiled eggs. You can never go wrong. Squeeze some more lemon on top. Then I added some delicious pickled onions. That took it to the top. Let me tell you these was so delicious. You got to try this recipe. This is just another quick easy snack that I like to snack on during the day when I'm not cooking. And you can never go wrong with some boiled eggs. Here, you take the first bite and you tell me.",
      "segments": [
        {
          "text": "Let's make some boiled eggs with spicy garlic butter sauce. First thing we're going to do is add our butter. Next I'm going to add some minced garlic. Going to add a tablespoon of spicy chili garlic sauce. Adding some smoked paprika garlic parsley seasoning cayenne pepper.",
          "startSeconds": 0,
          "durationSeconds": 14
        },
        {
          "text": "You can add honey that is your choice.",
          "startSeconds": 14,
          "durationSeconds": 2
        },
        {
          "text": "Squeeze some lemon juice. Make sure you take out the seeds. We're bringing everything to a simmer. That sauce looks so delicious. I'm going to go ahead and add it to my boiled eggs. You can never go wrong. Squeeze some more lemon on top. Then I added some delicious pickled onions. That took it to the top. Let me tell you these was so delicious. You got to try this recipe. This is just another quick easy snack that I like to snack on during the day when I'm not cooking. And you can never go wrong with some boiled eggs. Here, you take the first bite and you tell me.",
          "startSeconds": 16,
          "durationSeconds": 0
        }
      ]
    }
  }
}

export const YT_EXTRACTED = {
  "isRecipe": true,
  "title": "Boiled eggs with spicy garlic butter sauce",
  "summary": "Soft-boiled eggs smothered in a 60-second spicy garlic butter sauce with lemon, finished with pickled onions.",
  "servings": "2",
  "totalTime": "15 min",
  "ingredients": [
    {
      "quantity": "4",
      "item": "eggs",
      "note": "boiled and peeled",
      "group": "Eggs"
    },
    {
      "quantity": "4 tbsp",
      "item": "butter",
      "note": "",
      "group": "Spicy garlic butter"
    },
    {
      "quantity": "2 tsp",
      "item": "garlic",
      "note": "minced",
      "group": "Spicy garlic butter"
    },
    {
      "quantity": "1 tbsp",
      "item": "spicy chili garlic sauce",
      "note": "",
      "group": "Spicy garlic butter"
    },
    {
      "quantity": "½ tsp",
      "item": "smoked paprika",
      "note": "",
      "group": "Spicy garlic butter"
    },
    {
      "quantity": "½ tsp",
      "item": "garlic parsley seasoning",
      "note": "",
      "group": "Spicy garlic butter"
    },
    {
      "quantity": "¼ tsp",
      "item": "cayenne pepper",
      "note": "",
      "group": "Spicy garlic butter"
    },
    {
      "quantity": "1 tsp",
      "item": "honey",
      "note": "optional",
      "group": "Spicy garlic butter"
    },
    {
      "quantity": "1",
      "item": "lemon",
      "note": "juiced, seeds removed",
      "group": "Spicy garlic butter"
    },
    {
      "quantity": "",
      "item": "pickled onions",
      "note": "to finish",
      "group": "To serve"
    }
  ],
  "products": [
    {
      "name": "Chili garlic sauce",
      "kind": "store-bought",
      "note": "the spicy base of the sauce"
    },
    {
      "name": "Garlic parsley seasoning",
      "kind": "store-bought",
      "note": "any garlic-herb blend works"
    },
    {
      "name": "Small saucepan",
      "kind": "equipment",
      "note": "to melt and simmer the sauce"
    }
  ],
  "instructions": [
    "Boil the eggs, cool them and peel; halve them if you like.",
    "Melt the butter in a small saucepan over medium heat.",
    "Add the minced garlic and the chili garlic sauce.",
    "Stir in smoked paprika, garlic parsley seasoning and cayenne; add honey if using.",
    "Squeeze in the lemon juice (no seeds) and bring everything to a simmer.",
    "Spoon the sauce over the eggs, squeeze more lemon on top and finish with pickled onions."
  ],
  "tips": [
    "Quantities aren’t said in the video: start small with the cayenne and taste.",
    "The same sauce works on garlic bread or steak, as the description suggests.",
    "Pickled onions cut through the butter; the creator calls them the finishing touch."
  ],
  "tags": [
    "eggs",
    "snack",
    "garlic butter",
    "spicy",
    "quick"
  ]
}

export const YT_TABLE = "| Quantity | Ingredient                | Step / Action                          |\n|----------|---------------------------|----------------------------------------|\n|          |                           | **Eggs**                               |\n| 4        | eggs                      | boil, cool, peel                       |\n|          |                           | **Spicy garlic butter**                |\n| 4 tbsp   | butter                    | melt over medium heat                  |\n| 2 tsp    | minced garlic             | add, stir                              |\n| 1 tbsp   | chili garlic sauce        |                                        |\n| ½ tsp    | smoked paprika            | stir in                                |\n| ½ tsp    | garlic parsley seasoning  |                                        |\n| ¼ tsp    | cayenne pepper            |                                        |\n| 1 tsp    | honey (optional)          |                                        |\n| 1        | lemon, juiced             | add, bring to a simmer                 |\n|          |                           | **Serve**                              |\n|          |                           | spoon sauce over eggs, more lemon      |\n|          | pickled onions            | top                                    |"
