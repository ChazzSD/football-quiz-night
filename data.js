/* Final Whistle quiz night: question packs and player data.
   Facts checked up to the end of the 2024/25 season. Hosts can overrule any automatic mark. */
window.QD = (function () {

  /* Player facts used to auto-check Bingo and Noughts & Crosses.
     Name | nation | born | position | clubs (;) | honours (WC World Cup, CL Champions League, PL Premier League, EU Euros, BD Ballon d'Or) */
  const P = `Lionel Messi|Argentina|1987|FW|Barcelona;PSG;Inter Miami|WC;CL;BD
Cristiano Ronaldo|Portugal|1985|FW|Sporting CP;Man Utd;Real Madrid;Juventus;Al Nassr|CL;PL;EU;BD
Thierry Henry|France|1977|FW|Monaco;Juventus;Arsenal;Barcelona;New York Red Bulls|WC;EU;CL;PL
Zinedine Zidane|France|1972|MF|Cannes;Bordeaux;Juventus;Real Madrid|WC;EU;CL;BD
Ronaldinho|Brazil|1980|FW|Gremio;PSG;Barcelona;Milan;Flamengo;Atletico Mineiro|WC;CL;BD
Kaka|Brazil|1982|MF|Sao Paulo;Milan;Real Madrid;Orlando City|WC;CL;BD
Andrea Pirlo|Italy|1979|MF|Brescia;Inter;Milan;Juventus;New York City|WC;CL
Steven Gerrard|England|1980|MF|Liverpool;LA Galaxy|CL
Frank Lampard|England|1978|MF|West Ham;Chelsea;Man City;New York City|CL;PL
Wayne Rooney|England|1985|FW|Everton;Man Utd;DC United;Derby County|CL;PL
Didier Drogba|Ivory Coast|1978|FW|Le Mans;Guingamp;Marseille;Chelsea;Shanghai Shenhua;Galatasaray;Montreal Impact|CL;PL
Andres Iniesta|Spain|1984|MF|Barcelona;Vissel Kobe;Emirates Club|WC;EU;CL
Xavi|Spain|1980|MF|Barcelona;Al Sadd|WC;EU;CL
Sergio Ramos|Spain|1986|DF|Sevilla;Real Madrid;PSG;Monterrey|WC;EU;CL
Iker Casillas|Spain|1981|GK|Real Madrid;Porto|WC;EU;CL
Gianluigi Buffon|Italy|1978|GK|Parma;Juventus;PSG|WC
Petr Cech|Czech Republic|1982|GK|Sparta Prague;Rennes;Chelsea;Arsenal|CL;PL
Manuel Neuer|Germany|1986|GK|Schalke;Bayern Munich|WC;CL
Edwin van der Sar|Netherlands|1970|GK|Ajax;Juventus;Fulham;Man Utd|CL;PL
Rio Ferdinand|England|1978|DF|West Ham;Leeds United;Man Utd;QPR|CL;PL
John Terry|England|1980|DF|Chelsea;Aston Villa|CL;PL
Ashley Cole|England|1980|DF|Arsenal;Chelsea;Roma;LA Galaxy;Derby County|CL;PL
Paolo Maldini|Italy|1968|DF|Milan|CL
Cafu|Brazil|1970|DF|Sao Paulo;Real Zaragoza;Palmeiras;Roma;Milan|WC;CL
Roberto Carlos|Brazil|1973|DF|Palmeiras;Inter;Real Madrid;Fenerbahce;Corinthians|WC;CL
Luka Modric|Croatia|1985|MF|Dinamo Zagreb;Tottenham;Real Madrid;Milan|CL;BD
Gareth Bale|Wales|1989|FW|Southampton;Tottenham;Real Madrid;LAFC|CL
Luis Suarez|Uruguay|1987|FW|Nacional;Groningen;Ajax;Liverpool;Barcelona;Atletico Madrid;Gremio;Inter Miami|CL
Sergio Aguero|Argentina|1988|FW|Independiente;Atletico Madrid;Man City;Barcelona|PL
Zlatan Ibrahimovic|Sweden|1981|FW|Malmo;Ajax;Juventus;Inter;Barcelona;Milan;PSG;Man Utd;LA Galaxy|
Mohamed Salah|Egypt|1992|FW|Basel;Chelsea;Fiorentina;Roma;Liverpool|CL;PL
Virgil van Dijk|Netherlands|1991|DF|Groningen;Celtic;Southampton;Liverpool|CL;PL
Kevin De Bruyne|Belgium|1991|MF|Genk;Chelsea;Werder Bremen;Wolfsburg;Man City;Napoli|CL;PL
NGolo Kante|France|1991|MF|Caen;Leicester City;Chelsea;Al Ittihad|WC;CL;PL
Eden Hazard|Belgium|1991|FW|Lille;Chelsea;Real Madrid|CL;PL
Harry Kane|England|1993|FW|Tottenham;Leyton Orient;Millwall;Norwich City;Leicester City;Bayern Munich|
Erling Haaland|Norway|2000|FW|Molde;RB Salzburg;Dortmund;Man City|CL;PL
Bukayo Saka|England|2001|FW|Arsenal|
Jude Bellingham|England|2003|MF|Birmingham City;Dortmund;Real Madrid|CL
Rodri|Spain|1996|MF|Villarreal;Atletico Madrid;Man City|CL;PL;EU;BD
Ousmane Dembele|France|1997|FW|Rennes;Dortmund;Barcelona;PSG|WC;CL;BD
Son Heung-min|South Korea|1992|FW|Hamburg;Bayer Leverkusen;Tottenham;LAFC|
Cesc Fabregas|Spain|1987|MF|Arsenal;Barcelona;Chelsea;Monaco;Como|WC;EU;PL
Fernando Torres|Spain|1984|FW|Atletico Madrid;Liverpool;Chelsea;Milan;Sagan Tosu|WC;EU;CL
David Silva|Spain|1986|MF|Valencia;Eibar;Celta Vigo;Man City;Real Sociedad|WC;EU;PL
Riyad Mahrez|Algeria|1991|FW|Le Havre;Leicester City;Man City;Al Ahli|CL;PL
Angel Di Maria|Argentina|1988|FW|Rosario Central;Benfica;Real Madrid;Man Utd;PSG;Juventus|WC;CL
Romelu Lukaku|Belgium|1993|FW|Anderlecht;Chelsea;West Brom;Everton;Man Utd;Inter;Roma;Napoli|
Alisson Becker|Brazil|1992|GK|Internacional;Roma;Liverpool|CL;PL
Ederson|Brazil|1993|GK|Benfica;Man City|CL;PL
Raheem Sterling|England|1994|FW|Liverpool;Man City;Chelsea;Arsenal|PL
Jordan Henderson|England|1990|MF|Sunderland;Coventry City;Liverpool;Al Ettifaq;Ajax|CL;PL
Paul Pogba|France|1993|MF|Man Utd;Juventus;Monaco|WC
Antoine Griezmann|France|1991|FW|Real Sociedad;Atletico Madrid;Barcelona|WC
Karim Benzema|France|1987|FW|Lyon;Real Madrid;Al Ittihad|CL;BD
Robert Lewandowski|Poland|1988|FW|Lech Poznan;Dortmund;Bayern Munich;Barcelona|CL
Bruno Fernandes|Portugal|1994|MF|Novara;Udinese;Sampdoria;Sporting CP;Man Utd|
Marcus Rashford|England|1997|FW|Man Utd;Aston Villa;Barcelona|
Mesut Ozil|Germany|1988|MF|Schalke;Werder Bremen;Real Madrid;Arsenal;Fenerbahce;Istanbul Basaksehir|WC
Toni Kroos|Germany|1990|MF|Bayern Munich;Bayer Leverkusen;Real Madrid|WC;CL
Thomas Muller|Germany|1989|FW|Bayern Munich;Vancouver Whitecaps|WC;CL
Philipp Lahm|Germany|1983|DF|Bayern Munich;Stuttgart|WC;CL
Arjen Robben|Netherlands|1984|FW|Groningen;PSV;Chelsea;Real Madrid;Bayern Munich|CL;PL
Ruud van Nistelrooy|Netherlands|1976|FW|Heerenveen;PSV;Man Utd;Real Madrid;Hamburg;Malaga|PL
Patrick Vieira|France|1976|MF|Cannes;Milan;Arsenal;Juventus;Inter;Man City|WC;EU;PL
Ryan Giggs|Wales|1973|MF|Man Utd|CL;PL
Paul Scholes|England|1974|MF|Man Utd|CL;PL
David Beckham|England|1975|MF|Man Utd;Preston North End;Real Madrid;LA Galaxy;Milan;PSG|CL;PL
Michael Owen|England|1979|FW|Liverpool;Real Madrid;Newcastle;Man Utd;Stoke City|PL;BD
Alan Shearer|England|1970|FW|Southampton;Blackburn Rovers;Newcastle|PL
Jamie Vardy|England|1987|FW|Fleetwood Town;Leicester City|PL
Peter Schmeichel|Denmark|1963|GK|Brondby;Man Utd;Sporting CP;Aston Villa;Man City|CL;EU;PL
Thibaut Courtois|Belgium|1992|GK|Genk;Atletico Madrid;Chelsea;Real Madrid|CL;PL
Hugo Lloris|France|1986|GK|Nice;Lyon;Tottenham;LAFC|WC
David de Gea|Spain|1990|GK|Atletico Madrid;Man Utd;Fiorentina|PL
Gary Neville|England|1975|DF|Man Utd|CL;PL
Sol Campbell|England|1974|DF|Tottenham;Arsenal;Portsmouth;Newcastle|PL
Dennis Bergkamp|Netherlands|1969|FW|Ajax;Inter;Arsenal|PL
Robin van Persie|Netherlands|1983|FW|Feyenoord;Arsenal;Man Utd;Fenerbahce|PL
Carlos Tevez|Argentina|1984|FW|Boca Juniors;Corinthians;West Ham;Man Utd;Man City;Juventus|CL;PL
Yaya Toure|Ivory Coast|1983|MF|Olympiacos;Monaco;Barcelona;Man City|CL;PL
Vincent Kompany|Belgium|1986|DF|Anderlecht;Hamburg;Man City|PL
Sadio Mane|Senegal|1992|FW|Metz;RB Salzburg;Southampton;Liverpool;Bayern Munich;Al Nassr|CL;PL
Trent Alexander-Arnold|England|1998|DF|Liverpool;Real Madrid|CL;PL
Declan Rice|England|1999|MF|West Ham;Arsenal|
Phil Foden|England|2000|MF|Man City|CL;PL
Jack Grealish|England|1995|MF|Aston Villa;Notts County;Man City;Everton|CL;PL
Kylian Mbappe|France|1998|FW|Monaco;PSG;Real Madrid|WC
Neymar|Brazil|1992|FW|Santos;Barcelona;PSG;Al Hilal|CL
Vinicius Junior|Brazil|2000|FW|Flamengo;Real Madrid|CL
Casemiro|Brazil|1992|MF|Sao Paulo;Real Madrid;Porto;Man Utd|CL
Gabriel Jesus|Brazil|1997|FW|Palmeiras;Man City;Arsenal|PL
Roberto Firmino|Brazil|1991|FW|Hoffenheim;Liverpool;Al Ahli|CL;PL
Christian Pulisic|USA|1998|FW|Dortmund;Chelsea;Milan|CL
Cole Palmer|England|2002|MF|Man City;Chelsea|
Pedri|Spain|2002|MF|Las Palmas;Barcelona|EU
Lamine Yamal|Spain|2007|FW|Barcelona|EU
Wesley Sneijder|Netherlands|1984|MF|Ajax;Real Madrid;Inter;Galatasaray;Nice;Al Gharafa;Utrecht|CL
Andriy Shevchenko|Ukraine|1976|FW|Dynamo Kyiv;Milan;Chelsea|CL;BD
Ronaldo Nazario|Brazil|1976|FW|Cruzeiro;PSV;Barcelona;Inter;Real Madrid;Milan;Corinthians|WC;BD
Luis Figo|Portugal|1972|MF|Sporting CP;Barcelona;Real Madrid;Inter|CL;BD
Francesco Totti|Italy|1976|FW|Roma|WC
Alessandro Del Piero|Italy|1974|FW|Padova;Juventus;Sydney FC|WC;CL
Fabio Cannavaro|Italy|1973|DF|Napoli;Parma;Inter;Juventus;Real Madrid;Al Ahli Dubai|WC;BD
Pavel Nedved|Czech Republic|1972|MF|Sparta Prague;Lazio;Juventus|BD
Michael Ballack|Germany|1976|MF|Kaiserslautern;Bayer Leverkusen;Bayern Munich;Chelsea|
Samuel Etoo|Cameroon|1981|FW|Real Madrid;Mallorca;Barcelona;Inter;Anzhi;Chelsea;Everton|CL
Mateo Kovacic|Croatia|1994|MF|Dinamo Zagreb;Inter;Real Madrid;Chelsea;Man City|CL;PL
Javier Mascherano|Argentina|1984|MF|River Plate;Corinthians;West Ham;Liverpool;Barcelona|CL
Philippe Coutinho|Brazil|1992|MF|Vasco da Gama;Inter;Liverpool;Barcelona;Bayern Munich;Aston Villa;Al Duhail|CL
Kolo Toure|Ivory Coast|1981|DF|ASEC Mimosas;Arsenal;Man City;Liverpool;Celtic|PL
Gael Clichy|France|1985|DF|Cannes;Arsenal;Man City;Istanbul Basaksehir|PL
Samir Nasri|France|1987|MF|Marseille;Arsenal;Man City;Sevilla;Antalyaspor;West Ham;Anderlecht|PL
Leroy Sane|Germany|1996|FW|Schalke;Man City;Bayern Munich;Galatasaray|PL
Joao Cancelo|Portugal|1994|DF|Benfica;Valencia;Inter;Juventus;Man City;Bayern Munich;Barcelona;Al Hilal|PL
Steve McManaman|England|1972|MF|Liverpool;Real Madrid;Man City|CL
Michael Carrick|England|1981|MF|West Ham;Tottenham;Man Utd|CL;PL
Teddy Sheringham|England|1966|FW|Millwall;Nottingham Forest;Tottenham;Man Utd;Portsmouth;West Ham|CL;PL
Danny Drinkwater|England|1990|MF|Man Utd;Leicester City;Chelsea|PL
Jonathan Woodgate|England|1980|DF|Leeds United;Newcastle;Real Madrid;Tottenham;Stoke City;Middlesbrough|
Emmanuel Petit|France|1970|MF|Monaco;Arsenal;Barcelona;Chelsea|WC;EU;PL
Kieran Trippier|England|1990|DF|Burnley;Tottenham;Atletico Madrid;Newcastle|
Ashley Young|England|1985|MF|Watford;Aston Villa;Man Utd;Inter;Everton|PL
Edin Dzeko|Bosnia|1986|FW|Wolfsburg;Man City;Roma;Inter;Fenerbahce|PL
Alexis Sanchez|Chile|1988|FW|Udinese;Barcelona;Arsenal;Man Utd;Inter;Marseille;Sevilla|
Nicolas Anelka|France|1979|FW|PSG;Arsenal;Real Madrid;Liverpool;Man City;Fenerbahce;Bolton;Chelsea;Juventus;West Brom|EU;CL;PL
Peter Crouch|England|1981|FW|QPR;Portsmouth;Aston Villa;Southampton;Liverpool;Tottenham;Stoke City;Burnley|
Robbie Keane|Ireland|1980|FW|Wolves;Coventry City;Inter;Leeds United;Tottenham;Liverpool;LA Galaxy;Aston Villa|
Jermain Defoe|England|1982|FW|West Ham;Tottenham;Portsmouth;Toronto FC;Sunderland;Bournemouth;Rangers|
Gonzalo Higuain|Argentina|1987|FW|River Plate;Real Madrid;Napoli;Juventus;Milan;Chelsea;Inter Miami|
James Milner|England|1986|MF|Leeds United;Newcastle;Aston Villa;Man City;Liverpool;Brighton|CL;PL
Danny Welbeck|England|1990|FW|Man Utd;Sunderland;Arsenal;Watford;Brighton|PL
Theo Walcott|England|1989|FW|Southampton;Arsenal;Everton|
Andy Robertson|Scotland|1994|DF|Dundee United;Hull City;Liverpool|CL;PL
Diego Costa|Spain|1988|FW|Atletico Madrid;Chelsea;Wolves|PL
Olivier Giroud|France|1986|FW|Montpellier;Arsenal;Chelsea;Milan;LAFC|WC;CL
Jorginho|Italy|1991|MF|Napoli;Chelsea;Arsenal|EU;CL
Christian Eriksen|Denmark|1992|MF|Ajax;Tottenham;Inter;Brentford;Man Utd|
Antonio Rudiger|Germany|1993|DF|Stuttgart;Roma;Chelsea;Real Madrid|CL
Kai Havertz|Germany|1999|FW|Bayer Leverkusen;Chelsea;Arsenal|CL
Marc Overmars|Netherlands|1973|FW|Ajax;Arsenal;Barcelona|CL;PL
Patrice Evra|France|1981|DF|Monaco;Man Utd;Juventus;Marseille;West Ham|CL;PL
Nemanja Vidic|Serbia|1981|DF|Red Star Belgrade;Spartak Moscow;Man Utd;Inter|CL;PL
Claude Makelele|France|1973|MF|Nantes;Marseille;Celta Vigo;Real Madrid;Chelsea;PSG|CL;PL
Raul|Spain|1977|FW|Real Madrid;Schalke;Al Sadd;New York Cosmos|CL
Xabi Alonso|Spain|1981|MF|Real Sociedad;Liverpool;Real Madrid;Bayern Munich|WC;EU;CL
Pepe Reina|Spain|1982|GK|Barcelona;Villarreal;Liverpool;Napoli;Bayern Munich;Milan|WC;EU
Dimitar Berbatov|Bulgaria|1981|FW|Bayer Leverkusen;Tottenham;Man Utd;Fulham;Monaco|PL
`.trim().split('\n').map(l => {
    const [name, nat, born, pos, clubs, hon] = l.split('|');
    return { name, nat, born: +born, pos, clubs: clubs.split(';'), hon: hon ? hon.split(';') : [] };
  });

  /* Extra names for spelling help in the autocomplete. */
  const EXTRA = `Mikel Arteta|Pep Guardiola|Jurgen Klopp|Arne Slot|Alex Ferguson|Arsene Wenger|Carlo Ancelotti|Antonio Conte|Claudio Ranieri|Roberto Mancini|Manuel Pellegrini|Kenny Dalglish|Rafael Benitez|Roberto Di Matteo|Mauricio Pochettino|Ruben Amorim|Erik ten Hag|Unai Emery|Eddie Howe|Andy Cole|Robbie Fowler|Les Ferdinand|Ian Wright|Matt Le Tissier|Dwight Yorke|Ole Gunnar Solskjaer|Roy Keane|Nicky Butt|Denis Irwin|Jaap Stam|Ronny Johnsen|Phil Neville|Jesper Blomqvist|Henning Berg|Wes Brown|David May|Raimond van der Gouw|Jens Lehmann|Lauren|Kolo Toure|Freddie Ljungberg|Gilberto Silva|Robert Pires|Edu|Ray Parlour|Sylvain Wiltord|Nwankwo Kanu|Jose Antonio Reyes|Pascal Cygan|Martin Keown|Jeremie Aliadiere|Kasper Schmeichel|Danny Simpson|Wes Morgan|Robert Huth|Christian Fuchs|Marc Albrighton|Shinji Okazaki|Leonardo Ulloa|Jeffrey Schlupp|Andy King|Marcin Wasilewski|Demarai Gray|Gary Lineker|Bobby Charlton|Jimmy Greaves|Tom Finney|Nat Lofthouse|Vivian Woodward|David Platt|Bryan Robson|Geoff Hurst|Bobby Moore|Gordon Banks|Ruud Gullit|Marco van Basten|Frank Rijkaard|Johan Cruyff|Diego Maradona|Pele|Franz Beckenbauer|Gerd Muller|Michel Platini|Eusebio|George Best|Paolo Rossi|Roberto Baggio|Miroslav Klose|Lothar Matthaus|Jurgen Klinsmann|Oliver Kahn|Bastian Schweinsteiger|Mats Hummels|Jerome Boateng|Marco Reus|Ilkay Gundogan|Joshua Kimmich|Leon Goretzka|Jamal Musiala|Florian Wirtz|Serge Gnabry|Mario Gotze|Andre Schurrle|Mario Gomez|Timo Werner|Gerard Pique|Carles Puyol|Sergio Busquets|Jordi Alba|David Villa|Pedro|Juan Mata|Santi Cazorla|Alvaro Morata|Dani Carvajal|Isco|Marco Asensio|Nacho|Gavi|Nico Williams|Dani Olmo|Mikel Oyarzabal|Alejandro Grimaldo|Marc Cucurella|Unai Simon|Fermin Lopez|Frenkie de Jong|Matthijs de Ligt|Memphis Depay|Georginio Wijnaldum|Cody Gakpo|Denzel Dumfries|Xavi Simons|Ryan Gravenberch|Dirk Kuyt|Rafael van der Vaart|Clarence Seedorf|Patrick Kluivert|Jaap Stam|Edgar Davids|Gabriel Batistuta|Hernan Crespo|Juan Roman Riquelme|Javier Zanetti|Lautaro Martinez|Julian Alvarez|Enzo Fernandez|Alexis Mac Allister|Emiliano Martinez|Rodrigo De Paul|Cristian Romero|Lisandro Martinez|Paulo Dybala|Alejandro Garnacho|Pablo Zabaleta|Juan Sebastian Veron|Ivan Rakitic|Mario Mandzukic|Josko Gvardiol|Dejan Lovren|Ivan Perisic|Rivaldo|Romario|Bebeto|Dida|Lucio|Thiago Silva|David Luiz|Marquinhos|Fernandinho|Willian|Oscar|Ramires|Richarlison|Raphinha|Rodrygo|Bruno Guimaraes|Gabriel Martinelli|Gabriel Magalhaes|Lucas Paqueta|Antony|Fred|Douglas Costa|Hulk|Diego Forlan|Edinson Cavani|Federico Valverde|Darwin Nunez|Ronald Araujo|Diego Godin|Alvaro Recoba|Pierre-Emerick Aubameyang|Achraf Hakimi|Hakim Ziyech|Sofyan Amrabat|Yassine Bounou|Noussair Mazraoui|Youssef En-Nesyri|Mohamed Elneny|Omar Marmoush|Ahmed Hegazi|Ismail Matar|Omar Abdulrahman|Ali Mabkhout|Ahmed Khalil|Khalid Eisa|Salem Al-Dawsari|Yasser Al-Shahrani|Mohammed Al-Owais|Akram Afif|Almoez Ali|Hassan Al-Haydos|Sardar Azmoun|Mehdi Taremi|Ali Daei|Michael Essien|Asamoah Gyan|Abedi Pele|Jay-Jay Okocha|Nwankwo Kanu|Victor Osimhen|Ademola Lookman|Alex Iwobi|Wilfred Ndidi|Kelechi Iheanacho|Odion Ighalo|George Weah|Roger Milla|Emmanuel Adebayor|Seydou Keita|Frederic Kanoute|Kalidou Koulibaly|Edouard Mendy|Idrissa Gueye|Nicolas Jackson|Ismaila Sarr|Thomas Partey|Mohammed Kudus|Andre Ayew|Jordan Ayew|Bryan Mbeumo|Yoane Wissa|Amad Diallo|Wilfried Zaha|Serge Aurier|Franck Kessie|Eric Bailly|Sebastien Haller|Gervinho|Salomon Kalou|Emmanuel Eboue|Mamadou Sakho|Djibril Cisse|Louis Saha|Franck Ribery|Laurent Blanc|Marcel Desailly|Lilian Thuram|Bixente Lizarazu|Fabien Barthez|Didier Deschamps|Youri Djorkaeff|David Trezeguet|Sylvain Wiltord|Robert Pires|Christophe Dugarry|Eric Cantona|David Ginola|Raphael Varane|Benjamin Pavard|Lucas Hernandez|Theo Hernandez|Aurelien Tchouameni|Eduardo Camavinga|Adrien Rabiot|Kingsley Coman|Marcus Thuram|Randal Kolo Muani|Mike Maignan|William Saliba|Ibrahima Konate|Dayot Upamecano|Jules Kounde|Michael Olise|Bradley Barcola|Warren Zaire-Emery|Jean-Philippe Mateta|Ruben Dias|Bernardo Silva|Joao Felix|Rafael Leao|Diogo Jota|Pepe|Ricardo Carvalho|Deco|Nani|Ricardo Quaresma|Joao Moutinho|Diogo Dalot|Nuno Mendes|Vitinha|Joao Neves|Goncalo Ramos|Pedro Neto|Diogo Costa|Jose Sa|Ruben Neves|Joao Palhinha|Matheus Nunes|Eusebio|Rui Costa|Marco Verratti|Federico Chiesa|Ciro Immobile|Leonardo Bonucci|Giorgio Chiellini|Gianluigi Donnarumma|Nicolo Barella|Federico Dimarco|Sandro Tonali|Lorenzo Insigne|Mario Balotelli|Gianfranco Zola|Fabrizio Ravanelli|Christian Vieri|Filippo Inzaghi|Gennaro Gattuso|Alessandro Nesta|Daniele De Rossi|Fabio Quagliarella|Riccardo Calafiori|Davide Frattesi|Romelu Lukaku|Dries Mertens|Axel Witsel|Marouane Fellaini|Moussa Dembele|Jan Vertonghen|Toby Alderweireld|Thomas Vermaelen|Yannick Carrasco|Leandro Trossard|Jeremy Doku|Youri Tielemans|Amadou Onana|Christian Benteke|Divock Origi|Simon Mignolet|Michy Batshuayi|Lois Openda|Martin Odegaard|Alexander Sorloth|John Arne Riise|Ole Gunnar Solskjaer|Tore Andre Flo|Henrik Larsson|Freddie Ljungberg|Alexander Isak|Viktor Gyokeres|Dejan Kulusevski|Emil Forsberg|Victor Lindelof|Michael Laudrup|Brian Laudrup|Christian Eriksen|Kasper Hjulmand|Rasmus Hojlund|Pierre-Emile Hojbjerg|Simon Kjaer|Jan Oblak|Benjamin Sesko|Dusan Vlahovic|Aleksandar Mitrovic|Branislav Ivanovic|Nemanja Matic|Dusan Tadic|Sergej Milinkovic-Savic|Robert Lewandowski|Wojciech Szczesny|Jakub Blaszczykowski|Lukasz Fabianski|Piotr Zielinski|Khvicha Kvaratskhelia|Granit Xhaka|Xherdan Shaqiri|Manuel Akanji|Yann Sommer|Gregor Kobel|Hakan Calhanoglu|Arda Guler|Kenan Yildiz|Ferdi Kadioglu|Christian Pulisic|Tim Howard|Clint Dempsey|Landon Donovan|Brad Friedel|Weston McKennie|Tyler Adams|Gio Reyna|Alphonso Davies|Jonathan David|Javier Hernandez|Hirving Lozano|Raul Jimenez|Guillermo Ochoa|Rafael Marquez|James Rodriguez|Radamel Falcao|Luis Diaz|Jhon Duran|Davinson Sanchez|Arturo Vidal|Claudio Bravo|Gary Medel|Moises Caicedo|Pervis Estupinan|Antonio Valencia|Enner Valencia|Takumi Minamino|Kaoru Mitoma|Takehiro Tomiyasu|Wataru Endo|Shinji Kagawa|Keisuke Honda|Park Ji-sung|Ki Sung-yueng|Hwang Hee-chan|Kim Min-jae|Tim Cahill|Harry Kewell|Mark Viduka|Mark Schwarzer|Mat Ryan|Gareth Southgate|Tony Adams|Lee Dixon|Nigel Winterburn|David Seaman|Paul Merson|Ray Parlour|Stuart Pearce|Paul Gascoigne|Chris Waddle|Peter Shilton|Terry Butcher|John Barnes|Ian Rush|Graeme Souness|Kenny Dalglish|Alan Hansen|Mark Lawrenson|Jamie Carragher|Sami Hyypia|Dietmar Hamann|Jerzy Dudek|Harry Kewell|Djimi Traore|Steve Finnan|Luis Garcia|Milan Baros|Vladimir Smicer|Emile Heskey|Craig Bellamy|Dirk Kuyt|Daniel Sturridge|Jordan Henderson|Adam Lallana|Joe Gomez|Joel Matip|Fabinho|Diogo Jota|Dominik Szoboszlai|Curtis Jones|Harvey Elliott|Conor Bradley|Ibrahima Konate|Federico Chiesa|Florian Wirtz|Hugo Ekitike|Jeremie Frimpong|Milos Kerkez|Giorgi Mamardashvili|Gianfranco Zola|Dennis Wise|Marcel Desailly|Jimmy Floyd Hasselbaink|Eidur Gudjohnsen|Damien Duff|Joe Cole|Arjen Robben|Ricardo Carvalho|Paulo Ferreira|Michael Essien|Florent Malouda|Salomon Kalou|Ramires|Oscar|Juan Mata|Willian|Cesar Azpilicueta|Gary Cahill|Nemanja Matic|Pedro|Marcos Alonso|Ngolo Kante|Mason Mount|Reece James|Ben Chilwell|Kepa Arrizabalaga|Edouard Mendy|Thiago Silva|Conor Gallagher|Enzo Fernandez|Moises Caicedo|Nicolas Jackson|Noni Madueke|Levi Colwill|Robert Sanchez|Marc Cucurella|Joao Pedro|Liam Delap|Estevao|Pedro Neto|Jamie Gittens|Tony Adams|Patrick Vieira|Ashley Cole|Mathieu Flamini|Alexander Hleb|Emmanuel Adebayor|Tomas Rosicky|Bacary Sagna|Laurent Koscielny|Per Mertesacker|Aaron Ramsey|Jack Wilshere|Santi Cazorla|Olivier Giroud|Mesut Ozil|Alexis Sanchez|Hector Bellerin|Granit Xhaka|Alexandre Lacazette|Pierre-Emerick Aubameyang|Emile Smith Rowe|Ben White|Aaron Ramsdale|David Raya|Gabriel Martinelli|Thomas Partey|William Saliba|Oleksandr Zinchenko|Jurrien Timber|Leandro Trossard|Martin Zubimendi|Eberechi Eze|Noni Madueke|Viktor Gyokeres|Ethan Nwaneri|Myles Lewis-Skelly|Ledley King|Jermaine Jenas|Aaron Lennon|Luka Modric|Rafael van der Vaart|Emmanuel Adebayor|Hugo Lloris|Jan Vertonghen|Toby Alderweireld|Christian Eriksen|Dele Alli|Eric Dier|Moussa Sissoko|Lucas Moura|Dejan Kulusevski|Pedro Porro|Destiny Udogie|James Maddison|Pape Matar Sarr|Micky van de Ven|Guglielmo Vicario|Brennan Johnson|Dominic Solanke|Mohammed Kudus|Xavi Simons|Joe Hart|Pablo Zabaleta|Joleon Lescott|Gareth Barry|James Milner|Edin Dzeko|Mario Balotelli|Carlos Tevez|Samir Nasri|Fernandinho|Fernando|Wilfried Bony|Raheem Sterling|Kevin De Bruyne|Leroy Sane|Nicolas Otamendi|John Stones|Kyle Walker|Benjamin Mendy|Aymeric Laporte|Ilkay Gundogan|Bernardo Silva|Ederson|Riyad Mahrez|Ruben Dias|Joao Cancelo|Jack Grealish|Julian Alvarez|Erling Haaland|Manuel Akanji|Nathan Ake|Matheus Nunes|Mateo Kovacic|Josko Gvardiol|Jeremy Doku|Savinho|Omar Marmoush|Abdukodir Khusanov|Nico Gonzalez|Rayan Cherki|Tijjani Reijnders|Gianluigi Donnarumma|Rayan Ait-Nouri|Peter Schmeichel|Denis Irwin|Steve Bruce|Gary Pallister|Paul Ince|Andrei Kanchelskis|Lee Sharpe|Mark Hughes|Brian McClair|Eric Cantona|Andy Cole|Dwight Yorke|Teddy Sheringham|Fabien Barthez|Ruud van Nistelrooy|Juan Sebastian Veron|Diego Forlan|Cristiano Ronaldo|Louis Saha|Park Ji-sung|Nemanja Vidic|Patrice Evra|Michael Carrick|Owen Hargreaves|Nani|Anderson|Dimitar Berbatov|Antonio Valencia|Javier Hernandez|Chris Smalling|Phil Jones|Jonny Evans|Shinji Kagawa|Robin van Persie|Marouane Fellaini|Juan Mata|Angel Di Maria|Radamel Falcao|Daley Blind|Luke Shaw|Ander Herrera|Memphis Depay|Bastian Schweinsteiger|Morgan Schneiderlin|Anthony Martial|Zlatan Ibrahimovic|Paul Pogba|Henrikh Mkhitaryan|Eric Bailly|Victor Lindelof|Nemanja Matic|Romelu Lukaku|Alexis Sanchez|Fred|Aaron Wan-Bissaka|Harry Maguire|Daniel James|Bruno Fernandes|Odion Ighalo|Edinson Cavani|Donny van de Beek|Jadon Sancho|Raphael Varane|Casemiro|Lisandro Martinez|Antony|Tyrell Malacia|Christian Eriksen|Andre Onana|Mason Mount|Rasmus Hojlund|Kobbie Mainoo|Alejandro Garnacho|Leny Yoro|Manuel Ugarte|Joshua Zirkzee|Matthijs de Ligt|Noussair Mazraoui|Patrick Dorgu|Matheus Cunha|Bryan Mbeumo|Benjamin Sesko|Senne Lammens|Ollie Watkins|John McGinn|Emiliano Martinez|Youri Tielemans|Leon Bailey|Morgan Rogers|Ezri Konsa|Gabriel Agbonlahor|Ashley Young|Stewart Downing|Gareth Barry|Dwight Yorke|Paul Merson|Juan Pablo Angel|Christian Benteke|Alan Shearer|Les Ferdinand|David Ginola|Faustino Asprilla|Gary Speed|Shay Given|Nolberto Solano|Craig Bellamy|Kieron Dyer|Michael Owen|Obafemi Martins|Joey Barton|Fabricio Coloccini|Yohan Cabaye|Papiss Cisse|Demba Ba|Hatem Ben Arfa|Bruno Guimaraes|Alexander Isak|Anthony Gordon|Sandro Tonali|Joelinton|Nick Pope|Sven Botman|Fabian Schar|Harvey Barnes|Jacob Murphy|Nick Woltemade|Anthony Elanga|Yoane Wissa|Tim Cahill|Leighton Baines|Phil Jagielka|Seamus Coleman|Mikel Arteta|Marouane Fellaini|Ross Barkley|Jordan Pickford|Dominic Calvert-Lewin|Richarlison|Gylfi Sigurdsson|Idrissa Gueye|Duncan Ferguson|Kevin Campbell|Thomas Gravesen|Paolo Di Canio|Frederic Kanoute|Joe Cole|Carlton Cole|Mark Noble|Dimitri Payet|Michail Antonio|Jarrod Bowen|Lucas Paqueta|Tomas Soucek|Aaron Cresswell|Said Benrahma|Wes Morgan|Jamie Vardy|Kasper Schmeichel|Wilfred Ndidi|James Maddison|Harvey Barnes|Kelechi Iheanacho|Youri Tielemans|Ricardo Pereira|Caglar Soyuncu|Harry Maguire|Ben Chilwell|Matt Le Tissier|Rickie Lambert|Adam Lallana|Luke Shaw|Nathaniel Clyne|Dusan Tadic|Sadio Mane|James Ward-Prowse|Danny Ings|Jack Grealish|Yerry Mina|Raul Jimenez|Ruben Neves|Joao Moutinho|Adama Traore|Diogo Jota|Pedro Neto|Matheus Cunha|Hwang Hee-chan|Conor Coady|Romain Saiss|Nelson Semedo|Willy Boly|Jorgen Strand Larsen|Rayan Ait-Nouri|Leander Dendoncker|Daniel Podence|Michael Olise|Wilfried Zaha|Eberechi Eze|Marc Guehi|Jean-Philippe Mateta|Daniel Munoz|Adam Wharton|Dean Henderson|Yeremy Pino|Kaoru Mitoma|Pascal Gross|Lewis Dunk|Evan Ferguson|Joao Pedro|Danny Welbeck|Carlos Baleba|Yankuba Minteh|Georginio Rutter|Bryan Mbeumo|Ivan Toney|Yoane Wissa|Christian Norgaard|Kevin Schade|Mikkel Damsgaard|Igor Thiago|Morgan Gibbs-White|Chris Wood|Callum Hudson-Odoi|Murillo|Elliot Anderson|Taiwo Awoniyi|Anthony Elanga|Ola Aina|Matz Sels|Dominic Solanke|Antoine Semenyo|Justin Kluivert|Evanilson|Milos Kerkez|Ryan Christie|Aleksandar Mitrovic|Andreas Pereira|Raul Jimenez|Alex Iwobi|Joao Palhinha|Bernd Leno|Antonee Robinson|Calvin Bassey|Emile Smith Rowe|Harry Wilson|Liam Delap|Omari Hutchinson|Sam Morsy|Leif Davis|George Hirst|Conor Chaplin|Jordan Ayew|Bobby De Cordova-Reid|Stephy Mavididi|Abdul Fatawu|Kiernan Dewsbury-Hall|Jannik Vestergaard|Mads Hermansen|Tyler Dibling|Kamaldeen Sulemana|Jack Stephens|Taylor Harwood-Bellis|Aaron Ramsdale|Dominik Szoboszlai|Florian Wirtz|Hugo Ekitike|Alexander Isak|Ryan Gravenberch|Jeremie Frimpong|Granit Xhaka|Wilson Isidor|Chemsdine Talbi|Enzo Le Fee|Lukas Nmecha|Anton Stach|Jaka Bijol|Joe Rodon|Gabriel Gudmundsson|Brenden Aaronson|Noah Okafor|Daniel Farke|Jaidon Anthony|Lyle Foster|Zian Flemming|Josh Cullen|Martin Dubravka|Kyle Walker|Mateo Joseph|Josh Harrop|Fabio Silva|Raul Jimenez|Diego Jota|Conor Coady|Ruben Neves|Willy Boly|Matt Doherty|Helder Costa|Leander Dendoncker|Adama Traore|Ivan Cavaleiro|Benik Afobe|Steven Fletcher|Kevin Doyle|Sylvan Ebanks-Blake|Matt Jarvis|Karl Henry|Michael Kightly|Steve Bull|Robbie Keane|Joleon Lescott|Kenny Miller`;

  const NAMES = Array.from(new Set(P.map(p => p.name).concat(EXTRA.split('|').map(s => s.trim()).filter(Boolean)))).sort();

  const CLUBS = `Arsenal|Aston Villa|Bournemouth|Brentford|Brighton|Burnley|Chelsea|Crystal Palace|Everton|Fulham|Leeds United|Leicester City|Liverpool|Man City|Man Utd|Newcastle|Nottingham Forest|Southampton|Sunderland|Tottenham|West Ham|Wolves|Ipswich Town|Blackburn Rovers|Bolton|Portsmouth|Wigan Athletic|Derby County|Middlesbrough|Stoke City|Swansea City|Watford|Norwich City|QPR|West Brom|Sheffield United|Celtic|Rangers|Real Madrid|Barcelona|Atletico Madrid|Sevilla|Valencia|Villarreal|Real Sociedad|Athletic Club|Real Betis|Juventus|Milan|Inter|Napoli|Roma|Lazio|Atalanta|Fiorentina|Bayern Munich|Dortmund|Bayer Leverkusen|RB Leipzig|Schalke|Werder Bremen|Wolfsburg|Hamburg|PSG|Marseille|Lyon|Monaco|Lille|Ajax|PSV|Feyenoord|Benfica|Porto|Sporting CP|Galatasaray|Fenerbahce|Besiktas|Al Nassr|Al Hilal|Al Ittihad|Al Ahli|Al Ain|Al Wahda|Shabab Al Ahli|Sharjah|Al Jazira|Al Sadd|Inter Miami|LA Galaxy|LAFC|Boca Juniors|River Plate|Flamengo|Santos|Steaua Bucharest|Red Star Belgrade|Hamburg|Nottingham Forest|Aston Villa|Celtic|Benfica|Ipswich Town`.split('|');
  const NATIONS = `England|Scotland|Wales|Northern Ireland|Ireland|France|Spain|Portugal|Germany|Italy|Netherlands|Belgium|Croatia|Denmark|Sweden|Norway|Poland|Switzerland|Austria|Czech Republic|Czechoslovakia|Hungary|Serbia|Turkey|Greece|Ukraine|Russia|Soviet Union|West Germany|Brazil|Argentina|Uruguay|Chile|Colombia|Mexico|USA|Canada|Japan|South Korea|Australia|Qatar|Saudi Arabia|UAE|Morocco|Egypt|Senegal|Nigeria|Ghana|Ivory Coast|Cameroon|Algeria|South Africa|Switzerland|Sweden`.split('|');
  const MANAGERS = `Alex Ferguson|Kenny Dalglish|Arsene Wenger|Jose Mourinho|Carlo Ancelotti|Roberto Mancini|Manuel Pellegrini|Claudio Ranieri|Antonio Conte|Pep Guardiola|Jurgen Klopp|Arne Slot|Rafael Benitez|Mauricio Pochettino|Mikel Arteta|Unai Emery|Ruben Amorim|Erik ten Hag|Thomas Tuchel|Gareth Southgate|Zinedine Zidane|Luis Enrique|Xabi Alonso|Diego Simeone|Hansi Flick`.split('|');

  /* Top Ten lists. Answers with alternatives use "/" (accepted spellings). */
  const TOPTEN = [
    { id: 'plscorers', q: "Premier League all-time top ten goalscorers", kind: 'player', a: ['Alan Shearer', 'Harry Kane', 'Wayne Rooney', 'Mohamed Salah/Mo Salah', 'Andy Cole/Andrew Cole', 'Sergio Aguero', 'Frank Lampard', 'Thierry Henry', 'Robbie Fowler', 'Jermain Defoe'] },
    { id: 'euros', q: "The ten nations that have won the Euros", kind: 'nation', a: ['Spain', 'Germany/West Germany', 'Italy', 'France', 'Soviet Union/USSR', 'Czechoslovakia', 'Netherlands/Holland', 'Denmark', 'Greece', 'Portugal'] },
    { id: 'engscorers', q: "England men's all-time top ten goalscorers", kind: 'player', a: ['Harry Kane', 'Wayne Rooney', 'Bobby Charlton', 'Gary Lineker', 'Jimmy Greaves', 'Michael Owen', 'Tom Finney', 'Nat Lofthouse', 'Alan Shearer', 'Vivian Woodward'] },
    { id: 'bdo', q: "Name ten men's Ballon d'Or winners since 2000", kind: 'player', a: ['Luis Figo', 'Michael Owen', 'Ronaldo Nazario/Ronaldo', 'Pavel Nedved', 'Andriy Shevchenko', 'Ronaldinho', 'Fabio Cannavaro', 'Kaka', 'Cristiano Ronaldo', 'Lionel Messi', 'Luka Modric', 'Karim Benzema', 'Rodri', 'Ousmane Dembele'] },
    { id: 'ucl', q: "Name ten clubs that have won the European Cup / Champions League", kind: 'club', a: ['Real Madrid', 'Milan/AC Milan', 'Bayern Munich', 'Liverpool', 'Barcelona', 'Ajax', 'Inter/Inter Milan', 'Man Utd/Manchester United', 'Juventus', 'Benfica', 'Chelsea', 'Nottingham Forest', 'Porto', 'Celtic', 'Hamburg', 'Steaua Bucharest', 'Marseille', 'Dortmund/Borussia Dortmund', 'Feyenoord', 'Aston Villa', 'PSV', 'Red Star Belgrade', 'Man City/Manchester City', 'PSG/Paris Saint-Germain'] },
    { id: 'wcfinal', q: "Name ten nations that have played in a men's World Cup final", kind: 'nation', a: ['Uruguay', 'Argentina', 'Czechoslovakia', 'Italy', 'Hungary', 'Germany/West Germany', 'Brazil', 'Sweden', 'England', 'Netherlands/Holland', 'France', 'Croatia', 'Spain'] },
    { id: 'boot', q: "Name ten Premier League Golden Boot winners since 2010", kind: 'player', a: ['Didier Drogba', 'Carlos Tevez', 'Dimitar Berbatov', 'Robin van Persie', 'Luis Suarez', 'Sergio Aguero', 'Harry Kane', 'Mohamed Salah/Mo Salah', 'Sadio Mane', 'Pierre-Emerick Aubameyang', 'Jamie Vardy', 'Son Heung-min/Heung-min Son', 'Erling Haaland'] },
    { id: 'plmgr', q: "Name ten managers who have won the Premier League", kind: 'manager', a: ['Alex Ferguson', 'Kenny Dalglish', 'Arsene Wenger', 'Jose Mourinho', 'Carlo Ancelotti', 'Roberto Mancini', 'Manuel Pellegrini', 'Claudio Ranieri', 'Antonio Conte', 'Pep Guardiola', 'Jurgen Klopp', 'Arne Slot'] },
    { id: 'hosts', q: "Name ten countries that have hosted the men's World Cup", kind: 'nation', a: ['Uruguay', 'Italy', 'France', 'Brazil', 'Switzerland', 'Sweden', 'Chile', 'England', 'Mexico', 'Germany/West Germany', 'Argentina', 'Spain', 'USA/United States', 'South Korea', 'Japan', 'South Africa', 'Russia', 'Qatar', 'Canada'] },
    { id: 'treble', q: "Name ten players from Man Utd's 1998/99 treble-winning squad", kind: 'player', a: ['Peter Schmeichel', 'Gary Neville', 'Phil Neville', 'Jaap Stam', 'Ronny Johnsen', 'Denis Irwin', 'David Beckham', 'Roy Keane', 'Paul Scholes', 'Ryan Giggs', 'Nicky Butt', 'Andy Cole/Andrew Cole', 'Dwight Yorke', 'Teddy Sheringham', 'Ole Gunnar Solskjaer', 'Jesper Blomqvist', 'Henning Berg', 'Wes Brown', 'David May', 'Raimond van der Gouw'] },
    { id: 'invincibles', q: "Name ten players who played for Arsenal's 2003/04 Invincibles", kind: 'player', a: ['Jens Lehmann', 'Lauren', 'Sol Campbell', 'Kolo Toure', 'Ashley Cole', 'Freddie Ljungberg', 'Patrick Vieira', 'Gilberto Silva', 'Robert Pires', 'Dennis Bergkamp', 'Thierry Henry', 'Edu', 'Ray Parlour', 'Sylvain Wiltord', 'Nwankwo Kanu/Kanu', 'Jose Antonio Reyes', 'Pascal Cygan', 'Gael Clichy', 'Martin Keown', 'Jeremie Aliadiere'] },
    { id: 'leicester', q: "Name ten players from Leicester's 2015/16 title-winning squad", kind: 'player', a: ['Kasper Schmeichel', 'Danny Simpson', 'Wes Morgan', 'Robert Huth', 'Christian Fuchs', 'Riyad Mahrez', 'NGolo Kante/Kante', 'Danny Drinkwater', 'Marc Albrighton', 'Shinji Okazaki', 'Jamie Vardy', 'Leonardo Ulloa', 'Jeffrey Schlupp', 'Andy King', 'Marcin Wasilewski', 'Demarai Gray'] },
    { id: 'zlatan', q: "Name the nine clubs Zlatan Ibrahimovic played for (bonus for all nine)", kind: 'club', a: ['Malmo', 'Ajax', 'Juventus', 'Inter/Inter Milan', 'Barcelona', 'Milan/AC Milan', 'PSG/Paris Saint-Germain', 'Man Utd/Manchester United', 'LA Galaxy'] },
    { id: 'facup', q: "Name ten clubs that have won the FA Cup since 1990", kind: 'club', a: ['Man Utd/Manchester United', 'Tottenham', 'Liverpool', 'Arsenal', 'Everton', 'Chelsea', 'Portsmouth', 'Man City/Manchester City', 'Wigan Athletic/Wigan', 'Leicester City/Leicester', 'Crystal Palace'] }
  ];

  /* Ladder: sets of three questions, worth 1, 2 and 3. c = index of the correct option. */
  const LADDER = [
    [{ q: 'Which club did Thierry Henry join Arsenal from?', o: ['Monaco', 'Juventus', 'Barcelona', 'PSG'], c: 1 },
     { q: 'Who scored the winning goal in the 2014 World Cup final?', o: ['Thomas Muller', 'Andre Schurrle', 'Mario Gotze', 'Miroslav Klose'], c: 2 },
     { q: 'Leicester signed Riyad Mahrez from which French club?', o: ['Lyon', 'Le Havre', 'Lille', 'Marseille'], c: 1 }],
    [{ q: 'Which country won Euro 2016?', o: ['France', 'Wales', 'Portugal', 'Germany'], c: 2 },
     { q: 'Which club has won the most European Cups?', o: ['Milan', 'Bayern Munich', 'Liverpool', 'Real Madrid'], c: 3 },
     { q: "Who managed Chelsea to their first Champions League win in 2012?", o: ['Andre Villas-Boas', 'Roberto Di Matteo', 'Rafael Benitez', 'Carlo Ancelotti'], c: 1 }],
    [{ q: 'Which club plays its home games at Anfield?', o: ['Everton', 'Liverpool', 'Leeds United', 'Man Utd'], c: 1 },
     { q: 'Which country hosted the 2022 World Cup?', o: ['UAE', 'Saudi Arabia', 'Qatar', 'Russia'], c: 2 },
     { q: 'Who scored the fastest Premier League hat-trick, in 2 minutes 56 seconds?', o: ['Robbie Fowler', 'Sergio Aguero', 'Sadio Mane', 'Mohamed Salah'], c: 2 }],
    [{ q: 'How many players does each team start a match with?', o: ['10', '11', '12', '9'], c: 1 },
     { q: 'Erling Haaland joined Man City from which club?', o: ['RB Salzburg', 'Molde', 'Bayern Munich', 'Borussia Dortmund'], c: 3 },
     { q: 'Which country won the first World Cup in 1930?', o: ['Argentina', 'Brazil', 'Uruguay', 'Italy'], c: 2 }],
    [{ q: 'Which club is nicknamed the Gunners?', o: ['Arsenal', 'West Ham', 'Chelsea', 'Tottenham'], c: 0 },
     { q: 'Who won the Golden Boot at the 2018 World Cup?', o: ['Kylian Mbappe', 'Harry Kane', 'Antoine Griezmann', 'Romelu Lukaku'], c: 1 },
     { q: 'In which year did Leicester City win the Premier League?', o: ['2014', '2015', '2016', '2017'], c: 2 }],
    [{ q: 'Which country does Lionel Messi play for?', o: ['Spain', 'Argentina', 'Uruguay', 'Brazil'], c: 1 },
     { q: 'Which club did Cristiano Ronaldo join in January 2023?', o: ['Al Hilal', 'Al Ittihad', 'Al Nassr', 'Al Ahli'], c: 2 },
     { q: 'Which goalkeeper holds the record for most Premier League clean sheets?', o: ['David James', 'Edwin van der Sar', 'David de Gea', 'Petr Cech'], c: 3 }],
    [{ q: 'Which club won the Premier League in 2012 after being bought by Abu Dhabi owners in 2008?', o: ['Chelsea', 'Man City', 'Newcastle', 'Arsenal'], c: 1 },
     { q: 'Which UAE club won the 2023/24 AFC Champions League?', o: ['Al Wahda', 'Shabab Al Ahli', 'Al Ain', 'Sharjah'], c: 2 },
     { q: "Who scored Man City's stoppage-time title winner against QPR in 2012?", o: ['Edin Dzeko', 'Mario Balotelli', 'Carlos Tevez', 'Sergio Aguero'], c: 3 }],
    [{ q: 'What colour card means a player is sent off?', o: ['Yellow', 'Red', 'Blue', 'Green'], c: 1 },
     { q: 'Which nation won the 2022 World Cup?', o: ['France', 'Croatia', 'Argentina', 'Morocco'], c: 2 },
     { q: 'Who did Liverpool beat in the 2019 Champions League final?', o: ['Real Madrid', 'Tottenham', 'Barcelona', 'Ajax'], c: 1 }]
  ];

  /* Career Path: clubs revealed from hardest to easiest. */
  const CAREERS = [
    { a: 'Nicolas Anelka', clubs: ['Mumbai City', 'Shanghai Shenhua', 'Bolton', 'Real Madrid', 'Arsenal'], nat: 'France', pos: 'Striker' },
    { a: 'Mesut Ozil', clubs: ['Istanbul Basaksehir', 'Fenerbahce', 'Werder Bremen', 'Real Madrid', 'Arsenal'], nat: 'Germany', pos: 'Attacking midfielder' },
    { a: 'Romelu Lukaku', clubs: ['Anderlecht', 'West Brom', 'Napoli', 'Inter', 'Everton'], nat: 'Belgium', pos: 'Striker' },
    { a: 'Angel Di Maria', clubs: ['Rosario Central', 'Benfica', 'Juventus', 'Man Utd', 'Real Madrid'], nat: 'Argentina', pos: 'Winger' },
    { a: 'Gonzalo Higuain', clubs: ['River Plate', 'Inter Miami', 'Milan', 'Napoli', 'Chelsea'], nat: 'Argentina', pos: 'Striker' },
    { a: 'Robbie Keane', clubs: ['ATK', 'LA Galaxy', 'Inter', 'Leeds United', 'Tottenham'], nat: 'Ireland', pos: 'Striker' },
    { a: 'Peter Crouch', clubs: ['QPR', 'Portsmouth', 'Southampton', 'Stoke City', 'Liverpool'], nat: 'England', pos: 'Striker' },
    { a: 'Alexis Sanchez', clubs: ['Cobreloa', 'Udinese', 'Marseille', 'Barcelona', 'Arsenal'], nat: 'Chile', pos: 'Forward' },
    { a: 'Edin Dzeko', clubs: ['Teplice', 'Wolfsburg', 'Fenerbahce', 'Roma', 'Man City'], nat: 'Bosnia and Herzegovina', pos: 'Striker' },
    { a: 'Kevin De Bruyne', clubs: ['Genk', 'Werder Bremen', 'Wolfsburg', 'Napoli', 'Man City'], nat: 'Belgium', pos: 'Midfielder' },
    { a: 'Mohamed Salah', clubs: ['El Mokawloon', 'Basel', 'Fiorentina', 'Roma', 'Liverpool'], nat: 'Egypt', pos: 'Winger' },
    { a: 'Riyad Mahrez', clubs: ['Quimper', 'Le Havre', 'Al Ahli', 'Leicester City', 'Man City'], nat: 'Algeria', pos: 'Winger' },
    { a: 'NGolo Kante', clubs: ['Boulogne', 'Caen', 'Al Ittihad', 'Leicester City', 'Chelsea'], nat: 'France', pos: 'Midfielder' },
    { a: 'Virgil van Dijk', clubs: ['Groningen', 'Celtic', 'Southampton', 'Liverpool'], nat: 'Netherlands', pos: 'Centre-back' },
    { a: 'James Milner', clubs: ['Swindon Town', 'Brighton', 'Newcastle', 'Aston Villa', 'Man City'], nat: 'England', pos: 'Midfielder' },
    { a: 'Jermain Defoe', clubs: ['Bournemouth', 'Toronto FC', 'Rangers', 'Portsmouth', 'Tottenham'], nat: 'England', pos: 'Striker' },
    { a: 'Fernando Torres', clubs: ['Sagan Tosu', 'Milan', 'Atletico Madrid', 'Chelsea', 'Liverpool'], nat: 'Spain', pos: 'Striker' },
    { a: 'Wesley Sneijder', clubs: ['Al Gharafa', 'Utrecht', 'Nice', 'Galatasaray', 'Inter'], nat: 'Netherlands', pos: 'Attacking midfielder' },
    { a: 'Jordan Henderson', clubs: ['Coventry City', 'Al Ettifaq', 'Ajax', 'Sunderland', 'Liverpool'], nat: 'England', pos: 'Midfielder' },
    { a: 'Danny Welbeck', clubs: ['Preston North End', 'Sunderland', 'Watford', 'Brighton', 'Arsenal'], nat: 'England', pos: 'Striker' },
    { a: 'Zlatan Ibrahimovic', clubs: ['Malmo', 'LA Galaxy', 'Ajax', 'Inter', 'PSG'], nat: 'Sweden', pos: 'Striker' },
    { a: 'Carlos Tevez', clubs: ['Corinthians', 'Boca Juniors', 'Juventus', 'West Ham', 'Man City'], nat: 'Argentina', pos: 'Forward' }
  ];

  /* Slot Machine: four reels, name one player who fits all four. a = accepted answers. */
  const JACKPOTS = [
    { r: ['Played for Arsenal', 'Played for Barcelona', 'World Cup winner', '100+ Premier League games'], a: ['Thierry Henry', 'Cesc Fabregas', 'Emmanuel Petit'] },
    { r: ['Played for Liverpool', 'Played for Real Madrid', 'Champions League winner', 'English'], a: ['Steve McManaman', 'Trent Alexander-Arnold'] },
    { r: ['Played for Tottenham', 'Played for Real Madrid', 'Champions League winner', 'Played in the Premier League'], a: ['Gareth Bale', 'Luka Modric'] },
    { r: ['Played for Chelsea', 'Played for Inter', 'Champions League winner', 'Played in La Liga'], a: ['Samuel Etoo', 'Mateo Kovacic'] },
    { r: ['Played for Liverpool', 'Played for Barcelona', 'Champions League winner', 'South American'], a: ['Luis Suarez', 'Philippe Coutinho', 'Javier Mascherano'] },
    { r: ['Played for Arsenal', 'Played for Man City', 'Premier League winner', 'French'], a: ['Gael Clichy', 'Samir Nasri'] },
    { r: ['Played for Newcastle', 'Played for Real Madrid', 'England international', 'Played in the Premier League'], a: ['Michael Owen', 'Jonathan Woodgate'] },
    { r: ['Played for West Ham', 'Played for Man Utd', 'England international', 'Premier League winner'], a: ['Rio Ferdinand', 'Michael Carrick', 'Teddy Sheringham', 'Paul Ince'] },
    { r: ['Played for Everton', 'Played for Man Utd', 'Striker', '100+ Premier League goals'], a: ['Wayne Rooney', 'Romelu Lukaku'] },
    { r: ['Played for Leicester', 'Played for Chelsea', 'Premier League winner', 'Midfielder'], a: ['NGolo Kante', 'Danny Drinkwater'] },
    { r: ['Played for Man City', 'Played for Bayern Munich', 'Premier League winner', 'European'], a: ['Leroy Sane', 'Joao Cancelo'] },
    { r: ['Played for Chelsea', 'Played for Real Madrid', 'Champions League winner', 'Belgian'], a: ['Eden Hazard', 'Thibaut Courtois'] },
    { r: ['Played for Man Utd', 'Played for Real Madrid', 'Champions League winner', 'Played in the Premier League'], a: ['Cristiano Ronaldo', 'David Beckham', 'Casemiro', 'Raphael Varane', 'Angel Di Maria'] },
    { r: ['Played for Liverpool', 'Played for Chelsea', 'Champions League winner', 'Spanish'], a: ['Fernando Torres'] },
    { r: ['Played in Saudi Arabia', 'Played for Real Madrid', 'Ballon d\'Or winner', 'Striker'], a: ['Karim Benzema', 'Cristiano Ronaldo'] }
  ];

  /* Categories for Bingo and Noughts & Crosses. t = group, f = auto-check (null = host decides). */
  const MLS = ['LA Galaxy', 'New York Red Bulls', 'New York City', 'Inter Miami', 'Orlando City', 'DC United', 'LAFC', 'Montreal Impact', 'Toronto FC', 'New York Cosmos', 'Vancouver Whitecaps'];
  const GULF = ['Al Nassr', 'Al Hilal', 'Al Ittihad', 'Al Ahli', 'Al Ettifaq', 'Al Sadd', 'Al Gharafa', 'Al Duhail', 'Emirates Club', 'Al Ahli Dubai', 'Al Ain', 'Al Wahda', 'Shabab Al Ahli', 'Sharjah', 'Al Jazira'];
  /* Premier League Golden Boot winners (outright or shared) who are in the player data above. */
  const GB = ['Alan Shearer', 'Michael Owen', 'Thierry Henry', 'Ruud van Nistelrooy', 'Didier Drogba', 'Cristiano Ronaldo', 'Nicolas Anelka', 'Carlos Tevez', 'Dimitar Berbatov', 'Robin van Persie', 'Luis Suarez', 'Sergio Aguero', 'Harry Kane', 'Mohamed Salah', 'Sadio Mane', 'Jamie Vardy', 'Son Heung-min', 'Erling Haaland'];
  const club = n => ({ id: 'club:' + n, t: 'Clubs', label: n, f: p => p.clubs.includes(n) });
  const nat = n => ({ id: 'nat:' + n, t: 'Nations', label: n, f: p => p.nat === n });
  const hon = (c, l) => ({ id: 'hon:' + c, t: 'Trophies', label: l, f: p => p.hon.includes(c) });
  const CATS = [
    ...['Man Utd', 'Liverpool', 'Arsenal', 'Chelsea', 'Man City', 'Tottenham', 'Real Madrid', 'Barcelona', 'Juventus', 'Milan', 'Inter', 'Bayern Munich', 'PSG', 'Atletico Madrid', 'Aston Villa', 'Newcastle', 'Everton', 'West Ham', 'Leicester City', 'Dortmund', 'Ajax', 'Monaco', 'Roma', 'Southampton'].map(club),
    ...['England', 'France', 'Spain', 'Brazil', 'Argentina', 'Germany', 'Netherlands', 'Portugal', 'Italy', 'Belgium', 'Ivory Coast', 'Croatia'].map(nat),
    hon('WC', 'World Cup winner'), hon('CL', 'Champions League winner'), hon('PL', 'Premier League winner'), hon('EU', 'Euros winner'), hon('BD', "Ballon d'Or winner"),
    { id: 'mls', t: 'Other', label: 'Played in MLS', f: p => p.clubs.some(c => MLS.includes(c)) },
    { id: 'gulf', t: 'Other', label: 'Played in the Gulf', f: p => p.clubs.some(c => GULF.includes(c)) },
    { id: 'pos:GK', t: 'Other', label: 'Goalkeeper', f: p => p.pos === 'GK' },
    { id: 'pos:DF', t: 'Other', label: 'Defender', f: p => p.pos === 'DF' },
    { id: 'pos:FW', t: 'Other', label: 'Forward', f: p => p.pos === 'FW' },
    { id: 'dec:1970', t: 'Other', label: 'Born in the 1970s', f: p => p.born >= 1970 && p.born < 1980 },
    { id: 'dec:1980', t: 'Other', label: 'Born in the 1980s', f: p => p.born >= 1980 && p.born < 1990 },
    { id: 'dec:1990', t: 'Other', label: 'Born in the 1990s', f: p => p.born >= 1990 && p.born < 2000 },
    { id: 'hon:GB', t: 'Trophies', label: 'PL Golden Boot winner', f: p => GB.includes(p.name) },
    ...['Lionel Messi', 'Cristiano Ronaldo', 'Zlatan Ibrahimovic', 'David Beckham', 'Thierry Henry', 'Wayne Rooney', 'Steven Gerrard', 'Neymar', 'Mohamed Salah', 'Erling Haaland', 'Zinedine Zidane', 'Harry Kane', 'Kylian Mbappe', 'Didier Drogba'].map(n => ({ id: 'with:' + n, t: 'Played with', label: 'Played with ' + n.split(' ').pop(), f: null })),
    { id: 'big50', t: 'Other', label: '£50m+ transfer', f: null },
    { id: 'pl100', t: 'Other', label: '100+ PL goals', f: null }
  ];

  return { P, NAMES, CLUBS: Array.from(new Set(CLUBS)).sort(), NATIONS: Array.from(new Set(NATIONS)).sort(), MANAGERS, TOPTEN, LADDER, CAREERS, JACKPOTS, CATS };
})();
