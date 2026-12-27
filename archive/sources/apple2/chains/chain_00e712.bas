40 PRINT : HTAB 14: PRINT "Make new games file, or
50 PRINT : HTAB 14: PRINT "Start Dinosaur Discovery.
120 VTAB 17: HTAB 1: PRINT "Which?->"; SPC( 80)
130 VTAB 17: HTAB 10: GET A$: VTAB 17: HTAB 10
131 IF A$ = "S" OR A$ = "s" THEN  PRINT "Start Dinosaur Discovery": GOTO 140
132 IF A$ = "P" OR A$ = "p" THEN  PRINT "Print the tide tables": GOTO 140