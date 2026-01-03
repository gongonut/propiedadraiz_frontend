import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'frontend';
  authService = inject(AuthService);
  isMobileMenuOpen = signal(false);

  ngOnInit(): void {
    this.authService.checkAuth().subscribe();
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen.update(value => !value);
  }

  logout() {
    this.authService.logout();
    this.isMobileMenuOpen.set(false); // Close menu on logout
  }
}

/*
cd "C:\Users\Juan Carlos\Documents\proyectos\whatsapp-catalogo\frontend"
ng serve --port 4202
*/