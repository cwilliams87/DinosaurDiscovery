10801 IF F(3) = 2 OR F(3) = 5 THEN  PRINT "green";
10802 IF F(3) = 3 OR F(3) = 6 THEN  PRINT "violet";
10803 IF F(3) > 3 THEN  PRINT " eggs.": GOTO 10805
10804 PRINT " crystals."
10805 PRINT "Do you want to take ";: IF F(3) > 3 THEN  PRINT "one?";: GOTO 10807
10806 PRINT "some?";