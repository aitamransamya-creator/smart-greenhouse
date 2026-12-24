
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <time.h>

// =================================
// 1. CONFIGURATION WIFI
// =================================

const char* ssid = "4G-MIFI-E577";
const char* password = "1234567890";

// =================================
// 2. CONFIGURATION MQTT
// =================================

const char* mqtt_server = "192.168.100.48";
const int mqtt_port = 1883;

const char* mqtt_user = "greenhouse_user";
const char* mqtt_password = "Blvt3349";

// =================================
// 3. TOPICS MQTT
// =================================

const char* topicTelemetry =
"kit-esp32/02/B/GREENHOUSE/telemetry";

const char* topicLed =
"kit-esp32/02/B/GREENHOUSE/commands/led";

const char* topicStatus =
"kit-esp32/02/B/GREENHOUSE/status";

// =================================
// 4. CONFIGURATION CAPTEUR ET LED
// =================================

#define LED_PIN 27
#define DHT_PIN 13
#define DHT_TYPE DHT22
DHT dht(DHT_PIN, DHT_TYPE);
const bool USE_SIMULATED_DATA = false;
// =================================
// 5. OBJETS WIFI ET MQTT
// =================================

WiFiClient espClient;
PubSubClient client(espClient);

// =================================
// 6. VARIABLES
// =================================

unsigned long lastMeasurement = 0;
const unsigned long measurementInterval = 10000;

unsigned long lastReconnectAttempt = 0;

// =================================
// 7. TEST LED EXTERNE
// =================================

void testLED() {

  Serial.println("\n===== TEST LED EXTERNE =====");

  digitalWrite(LED_PIN, HIGH);
  Serial.println("GPIO 27 = HIGH : LED ON");

  delay(3000);

  digitalWrite(LED_PIN, LOW);
  Serial.println("GPIO 27 = LOW : LED OFF");

  delay(3000);

  Serial.println("===== FIN TEST LED =====\n");
}

// =================================
// 8. RECEPTION DES COMMANDES LED
// =================================

void callback(char* topic, byte* payload, unsigned int length) {

  String message = "";

  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  message.trim();
  message.toUpperCase();

  Serial.println("\n===== COMMANDE MQTT RECUE =====");

  Serial.print("Topic : ");
  Serial.println(topic);

  Serial.print("Commande : ");
  Serial.println(message);

  if (String(topic) == topicLed) {

    if (message == "ON") {

      digitalWrite(LED_PIN, HIGH);
      Serial.println("LED EXTERNE ALLUMEE !");
    }

    else if (message == "OFF") {

      digitalWrite(LED_PIN, LOW);
      Serial.println("LED EXTERNE ETEINTE !");
    }

    else {

      Serial.println("Commande inconnue !");
    }

    Serial.print("Etat GPIO 27 : ");
    Serial.println(digitalRead(LED_PIN));
  }
}

// =================================
// 9. CONNEXION WIFI
// =================================

void setup_wifi() {

  Serial.print("Connexion Wi-Fi...");

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {

    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWi-Fi connecte !");

  Serial.print("Adresse IP ESP32 : ");
  Serial.println(WiFi.localIP());
}

// =================================
// 10. RECONNEXION MQTT
// =================================

void reconnect_mqtt() {

  if (client.connected()) {
    return;
  }

  Serial.print("Connexion MQTT...");

  if (client.connect(
    "ESP32-GREENHOUSE-01",
    mqtt_user,
    mqtt_password,
    topicStatus,
    1,
    true,
    "offline"
  )) {

    Serial.println("MQTT connecte !");

    if (client.subscribe(topicLed)) {
      Serial.println("Abonnement LED reussi !");
    }

    client.publish(topicStatus, "online", true);

    Serial.println("Statut ESP32 : online");
  }

  else {

    Serial.print("Echec MQTT : ");
    Serial.println(client.state());
  }
}

// =================================
// 11. ENVOI DES MESURES DHT22
// =================================

void sendMeasurements() {

  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (isnan(temperature) || isnan(humidity)) {

    Serial.println("Erreur lecture DHT22 !");
    return;
  }

  time_t now = time(nullptr);

  long long timestamp;

  if (now > 100000) {
    timestamp = (long long)now * 1000LL;
  }
  else {
    timestamp = (long long)millis();
  }

  char payload[200];

  snprintf(
    payload,
    sizeof(payload),
    "{\"deviceId\":\"GREENHOUSE-01\","
    "\"temperature\":%.2f,"
    "\"humidity\":%.2f,"
    "\"source\":\"real\","
    "\"timestamp\":%lld}",
    temperature,
    humidity,
    timestamp
  );

  Serial.println("\n===== MESURES DHT22 =====");

  Serial.print("Temperature : ");
  Serial.print(temperature);
  Serial.println(" C");

  Serial.print("Humidite : ");
  Serial.print(humidity);
  Serial.println(" %");

  if (client.publish(topicTelemetry, payload)) {

    Serial.println("Mesures envoyees MQTT !");
  }

  else {

    Serial.println("Erreur envoi mesures !");
  }
}

// =================================
// 12. INITIALISATION
// =================================

void setup() {

  Serial.begin(115200);

  delay(1000);

  Serial.println("\n===== SMART GREENHOUSE =====");

  pinMode(LED_PIN, OUTPUT);

  // Test de la LED externe
  testLED();

  // Initialisation du capteur
  dht.begin();

  // Connexion Wi-Fi
  setup_wifi();

  // Synchronisation de l'heure
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");

  Serial.println("Synchronisation heure demandee.");

  // Configuration MQTT
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);

  reconnect_mqtt();

  Serial.println("===== ESP32 PRET =====");
}

// =================================
// 13. BOUCLE PRINCIPALE
// =================================

void loop() {

  if (WiFi.status() != WL_CONNECTED) {
    setup_wifi();
  }

  if (!client.connected()) {

    if (millis() - lastReconnectAttempt >= 3000) {

      lastReconnectAttempt = millis();

      reconnect_mqtt();
    }
  }

  else {

    client.loop();

    if (millis() - lastMeasurement >= measurementInterval) {

      lastMeasurement = millis();

      sendMeasurements();
    }
  }
}
