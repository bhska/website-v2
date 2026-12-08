# Language is a field on each entry, not full localisation

The UI stays in English, and each Post (and other long-form entry) carries a `language` field (id or en) that drives `lang`, `og:locale` and `inLanguage`. We did not build `/id` and `/en` routes with hreflang because the owner writes each piece in one language and does not translate. Payload's field localisation can be turned on later if that changes.
