import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

//import { AuthService } from 'tu-ruta-al-servicio'; // Importa tu servicio de autenticación
import { HttpClient, HttpClientModule } from '@angular/common/http'; // <-- Añade esto
declare const bootstrap: any; // Añade esto al inicio del archivo
import { Router } from '@angular/router';
import { UserModel } from '../../models/UserModel.model';

import { CompanyService } from '../../services/company.service';
import { CompanyListReq } from '../../models/company/CompanyListReq.model';
import { CompanyListRes } from '../../models/company/CompanyListRes.model';



import Swal from 'sweetalert2';


@Component({
  selector: 'app-loginadm',
  imports: [ReactiveFormsModule,
    HttpClientModule
  ],
  templateUrl: './loginadm.component.html',
  styleUrl: './loginadm.component.css',
})
export class LoginadmComponent implements OnInit {

  loginForm: FormGroup;
  
  constructor(
    private fb: FormBuilder,
    private router: Router,   
    private http: HttpClient,    
    private companyService: CompanyService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      htmlCompany: []
    });
  }

  error = false;  
  showPassword = false;
  loggedUser: string = '';
  sessIdCompany: string = '';
  sessNomCompany: string = '';
  
  listMain: CompanyListRes[] = [];
  userModel: UserModel = { userModel: '', passModel: '' };
  
  companyListReq: CompanyListReq = {
    idCompany: 0,
    idApplication: 0,
    operationType: 0
  }
  
  

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');        
    this.loggedUser = user;       
    this.getInitialList(1,1,1);

  }

  getInitialList(pIdApplication: number,
                 pIdCompany: number,
                 pTypeOperation: number
                ){
    this.companyListReq.idApplication = pIdApplication;
    this.companyListReq.idCompany = pIdCompany;
    this.companyListReq.operationType = pTypeOperation;
    
    this.companyService.getListCompanies(this.companyListReq).subscribe({
    next: (response) => {
      this.listMain = response;    
      console.log("Lista principal: ", this.listMain);    
    },
      error: () => {
        this.error = true;
      }
    });	  
  }

  async onSubmit() {
    if (this.loginForm.valid) {

      // const isValidUser = await this.authService.login(
      //   this.loginForm.value.username,
      //   this.loginForm.value.password
      // );
      //const isValidUser = true;
      
      console.log('this.loginForm.value.username: ',this.loginForm.value.username);
      console.log('this.loginForm.value.password: ',this.loginForm.value.password);
      console.log('this.loginForm.value.htmlCompany: ',this.loginForm.value.htmlCompany);

      this.userModel.userModel = this.loginForm.value.username;
      this.userModel.passModel = this.loginForm.value.password;

      localStorage.setItem('currentUser', JSON.stringify(this.loginForm.value.username));      
      localStorage.setItem('sessIdCompany', JSON.stringify(this.sessIdCompany));      
      localStorage.setItem('sessNomCompany', JSON.stringify(this.sessNomCompany));      
      
      Swal.fire({
        title: "Validando Acceso!",
        html: "Validando información, espere un momento.",
        timer: 2000,
        timerProgressBar: true,
        didOpen: () => {
          Swal.showLoading();
        },
        willClose: () => {
          clearInterval(2000);
        }
      }).then((result) => {        
        if (result.dismiss === Swal.DismissReason.timer) {
          console.log("I was closed by the timer");
          this.router.navigateByUrl('/concepts');
        }
      });
      
    }
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }  

  onSelectionChange(event: any) {
    const selectedElement = event.target;
    const value = selectedElement.value;
    console.log('Selected value is:', value);   
    const label = selectedElement.options[selectedElement.selectedIndex].text;
    console.log('Selected LABEL is:', label);   
    this.sessIdCompany = value;
    this.sessNomCompany = label;


  }

}
