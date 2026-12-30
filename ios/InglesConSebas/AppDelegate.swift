import FirebaseCore
import UIKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    // Push (F2-03): Firebase solo arranca si la build trae GoogleService-Info.plist (ignorado por
    // git; lo copia la fase «[Firebase] Copiar GoogleService-Info.plist»). Sin él la app arranca
    // sin push y FirebasePushAdapter responde no_disponible.
    if Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist") != nil {
      FirebaseApp.configure()
    }
    return true
  }
}
