# Import modułów 14–15

Źródło: https://itexamanswers.net/ccna-1-v7-modules-14-15-network-application-communications-exam-answers.html

Odczyt przez Computer Use: 2 grudnia 2026 r. Data aktualizacji strony: 24 sierpnia 2026 r.

Plik: `public/questions-14-15.json`, `moduleId: "14-15"`, identyfikatory `m14-15-q001`–`m14-15-q061`. Wszystkie 61 pytań: 44 pojedynczego wyboru, 16 wielokrotnego wyboru i 1 dopasowanie. Zestaw nie zawiera zadań zależnych od zewnętrznego pliku Packet Tracer. Treści, opcje i objaśnienia są po polsku, nazwy protokołów i polecenia zachowano.

Pytanie 13 z porządkowania przepisano jako dopasowanie kroków 1–4 do wymiany FIN, ACK, FIN, ACK. Nie wyświetla się grafiki z rozwiązaniem.

Doprecyzowano źródłowe uproszczenia:

- 1: port efemeryczny nie musi być wybierany losowo w każdej implementacji.
- 2: uzgadnianie ustanawia połączenie, ale nie gwarantuje sukcesu przy niedostępnej sieci.
- 5–6: okno dotyczy bajtów w locie; odbiorca może potwierdzać wcześniej, a nadawcę ogranicza też kontrola przeciążenia.
- 15: zapytania DNS mogą używać zarówno UDP, jak i TCP; transfer stref typowo używa TCP.
- 16: UDP przekazuje datagramy bez porządkowania, nie składa z nich uporządkowanego strumienia.
- 18 i 22: zakres odpowiedzi TCP odniesiono do HTTP/1.1 i HTTP/2; HTTP/3 działa przez QUIC nad UDP.
- 19: UDP ma sumę kontrolną, więc błędne zdanie źródła o poleganiu na aplikacji w wykrywaniu błędów zmieniono na pozostawienie aplikacji dodatkowej obsługi niezawodności.
- 27: DHCPOFFER może być broadcastem lub unicastem; nie jest zawsze unicastem.
- 40: FTP też może utrzymywać połączenie sterujące; zaleta SMB dotyczy pracy z zasobami przez sesję.
- 43: MX wskazuje nazwę serwera i preferencję, a nie bezpośrednio jego IP.
- 48: transport rozróżnia połączenia, a przeglądarka przypisuje je do okien lub kart.
- 50–52: jawnie przyjęto pierwszy bajt równy 1 oraz 1500 bajtów danych na segment. ACK wskazuje następny oczekiwany bajt: 3001, 4501 lub 6001.
- 53–61: podano standardowe porty, doprecyzowując początkowe żądanie TFTP, sterowanie FTP, zapytanie do agenta SNMP i SMTP między serwerami.
