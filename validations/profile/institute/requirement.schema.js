const { z } = require("zod");
const requirementSchema = z
  .object({
    courseName: z.string().min(3),

    courseCode: z.string().optional(),

    category: z.string(),
    subCategory: z.string(),

    deliveryMode: z.enum(["online", "offline", "not_known"]),

    location: z.string().optional(),

    participantCountType: z.enum(["known", "approx", "not_known"]),
    participants: z.number().optional(),

    scheduling: z.enum(["weekdays", "weekends", "continuous"]).optional(),

    duration: z.object({
      type: z.enum(["known", "not_known"]),
      length: z.number().optional(),
      unit: z.enum(["days", "weeks", "months"]).optional(),
      perDayHours: z.number().optional(),
    }),

    approximateBudget: z.object({
      amount: z.number().min(0).optional(),
      currency: z
        .enum([
          "USD",
          "EUR",
          "GBP",
          "JPY",
          "AUD",
          "CAD",
          "CHF",
          "CNY",
          "INR",
          "SGD",
        ])
        .optional(), 
    }).optional(),

    approximateStartDate: z.coerce.date().optional(),

    audience: z.object({
      type: z.enum(["fresher", "intermediate", "advanced", "not_known"]),
      remarks: z.string().optional(),
    }),

    languages: z.object({
      selected: z
        .array(
          z.enum([
            "english",
            "hindi",
            "tamil",
            "telugu",
            "spanish",
            "french",
            "arabic",
            "other",
          ]),
        )
        .optional(),
      other: z.string().optional(),
    }),

    additionalNotes: z.string().max(500).optional(),
  })
  .strict()
.superRefine((data,ctx)=>{  

    if (data.category && !data.subCategory) {
  ctx.addIssue({
    path: ["subCategory"],
    message: "Subcategory is required",
  });
}
if (data.deliveryMode === "offline" && !data.location) {
  ctx.addIssue({
    path: ["location"],
    message: "Location is required for offline mode",
  });
}

if (data.participantCountType === "known" && data.participants == null) {
  ctx.addIssue({
    path: ["participants"],
    message: "Participants required when type is known",
  });
}

if (data.duration.type === "known") {
  if (data.duration.length == null) {
    ctx.addIssue({
      path: ["duration", "length"],
      message: "Duration length is required",
    });
  }

  if (!data.duration.unit) {
    ctx.addIssue({
      path: ["duration", "unit"],
      message: "Duration unit is required",
    });
  }
}

if (
  data.approximateBudget?.amount != null &&
  !data.approximateBudget.currency
) {
  ctx.addIssue({
    path: ["approximateBudget", "currency"],
    message: "Currency is required when amount is provided",
  });
}

 if (
    data.languages?.selected?.includes("other") &&
    !data.languages.other
  ) {
    ctx.addIssue({
      path: ["languages", "other"],
      message: "Please specify other language",
    });
  }
  });
module.exports = requirementSchema;