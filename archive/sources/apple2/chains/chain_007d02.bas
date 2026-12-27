11737 NEXT
11738 F(7) =  INT (F(7) / 2) * 2 + 1
11765 HCOLOR= 0: DRAW 96 AT F(7) + 3,F(8) - 5: DRAW 96 AT F(7) + 5,F(8) - 5
11766 HCOLOR= 1: IF J = 1 OR J = 4 THEN  HCOLOR= 5
11767 IF J = 3 OR J = 6 THEN  HCOLOR= 2:F(7) = F(7) - 1
11770 DRAW 11 + 69 * (F = 0) AT F(7) + 4,F(8) - 3: IF J > 3 THEN  DRAW 11 + 69 * (F = 0) AT F(7) + 4,F(8) - 4
11790 X(J) =  INT ((F(7) - 17) / 11.67) + 1:Y(J) =  INT (F(8) / 12) + 1:F(J) = K
11800 NEXT : RETURN