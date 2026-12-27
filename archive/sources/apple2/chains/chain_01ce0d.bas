109 VTAB 18: PRINT Q$;: HTAB 10: GET A$: IF A$ > "a" AND A$ < "z" THEN A$ =  CHR$ ( ASC (A$) - 32)
112 VTAB 19: CALL  - 958: VTAB 18: HTAB 10: IF A$ = "C" THEN  PRINT "Continuing a saved game": GOTO 121
114 IF A$ = "S" THEN  PRINT "Starting a new game": GOTO 121
120 GOTO 104