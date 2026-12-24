# Security

Report a problem privately with GitHub's "Report a vulnerability" button in the Security tab.

Map records and cards are treated as data: text is escaped in the model and cards accept only known fields and ranges. The model files contain no scripts. The only code for Studio is `setup.luau`, which you paste yourself: it changes the imported model and Lighting, needs no network and leaves nothing running in the game. Compare it with [the one in this repository](studio/setup.luau) if you got it from somebody else.
