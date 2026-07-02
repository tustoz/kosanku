import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'core/network/api_client.dart';
import 'app.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  ApiClient.init();
  try {
    await Firebase.initializeApp();
  } catch (_) {}
  runApp(const KosankuApp());
}
