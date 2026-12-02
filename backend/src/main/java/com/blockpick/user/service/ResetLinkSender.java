package com.blockpick.user.service;

public interface ResetLinkSender {

    void send(String email, String link);
}
