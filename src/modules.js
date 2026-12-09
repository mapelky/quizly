export const modules = [
  ['Sieci dzisiaj', 'Urządzenia, topologie i współczesny Internet'],
  ['Pierwsza konfiguracja', 'Przełączniki, hosty i podstawy Cisco IOS'],
  ['Protokoły i modele', 'Komunikacja w modelach OSI i TCP/IP'],
  ['Warstwa fizyczna', 'Sygnały, przewody i media transmisyjne'],
  ['Systemy liczbowe', 'Zapis binarny, dziesiętny i szesnastkowy'],
  ['Warstwa łącza danych', 'Ramki, dostęp do medium i topologie'],
  ['Przełączanie Ethernet', 'Adresy MAC i działanie przełączników'],
  ['Warstwa sieciowa', 'Pakiety IP i wybór drogi przez sieć'],
  ['Rozwiązywanie adresów', 'Protokoły ARP i IPv6 Neighbor Discovery'],
  ['Konfiguracja routera', 'Interfejsy, bramy i podstawy routingu'],
  ['Adresowanie IPv4', 'Podsieci, maski i planowanie adresacji'],
  ['Adresowanie IPv6', 'Adresy, prefiksy i konfiguracja IPv6'],
  ['ICMP', 'Ping, traceroute i diagnostyka połączeń'],
  ['Warstwa transportowa', 'TCP, UDP, porty i niezawodność transmisji'],
  ['Warstwa aplikacji', 'Usługi DNS, DHCP, HTTP i poczta'],
  ['Podstawy bezpieczeństwa', 'Zagrożenia i ochrona urządzeń sieciowych'],
  ['Budowa małej sieci', 'Projektowanie, konfiguracja i diagnostyka'],
].map(([title, description], index) => ({ id: index + 1, title, description }));

modules.push({ id: '1-3', title: 'Łączność i komunikacja', description: 'Sprawdzian z modułów 1–3: podstawy sieci, konfiguracja urządzeń oraz protokoły i modele komunikacji.' });
modules.push({ id: '4-7', title: 'Pojęcia Ethernet', description: 'Sprawdzian z modułów 4–7: warstwa fizyczna, systemy liczbowe, warstwa łącza danych i przełączanie Ethernet.' });
modules.push({ id: '8-10', title: 'Komunikacja między sieciami', description: 'Sprawdzian z modułów 8–10: warstwa sieciowa, ARP, IPv6 Neighbor Discovery i konfiguracja routerów.' });
modules.push({ id: '11-13', title: 'Adresowanie IP', description: 'Sprawdzian z modułów 11–13: podsieci IPv4, adresowanie IPv6, ICMP i diagnostyka połączeń.' });
modules.push({ id: '14-15', title: 'Komunikacja aplikacji sieciowych', description: 'Sprawdzian z modułów 14–15: TCP, UDP, porty, protokoły aplikacji i modele komunikacji.' });
modules.push({ id: '16-17', title: 'Budowa i zabezpieczanie małej sieci', description: 'Sprawdzian z modułów 16–17: bezpieczeństwo, SSH, zagrożenia i diagnostyka małej sieci.' });
modules.push({ id: 'final', title: 'Egzamin końcowy', description: 'Final Exam CCNA 1 v7: pytania z całego kursu Introduction to Networks.' });
modules.push({ id: 'ndg-linux-final', title: 'NDG Linux - Final Exam', description: 'NDG Linux Essentials 2.21 final exam covering Modules 2–18.' });

export function questionCount(count) {
  const ending = count % 10;
  const teen = count % 100;
  return `${count} ${count === 1 ? 'pytanie' : ending >= 2 && ending <= 4 && !(teen >= 12 && teen <= 14) ? 'pytania' : 'pytań'}`;
}
